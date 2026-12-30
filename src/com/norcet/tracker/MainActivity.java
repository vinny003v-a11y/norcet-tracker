package com.norcet.tracker;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {

    private static final String DATA_FILE = "norcet_tracker_data.json";
    private static final int REQ_EXPORT_JSON = 1001;
    private static final int REQ_IMPORT_JSON = 1002;
    private static final int REQ_NOTIF_PERM = 1003;

    private FrameLayout rootLayout;
    private WebView webView;
    private String pendingExportJson = null;
    private String pendingTestMsg = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        rootLayout = new FrameLayout(this);
        rootLayout.setBackgroundColor(Color.parseColor("#F4F7F9"));

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#F4F7F9"));

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setSupportZoom(false);
        settings.setTextZoom(100);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);

        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setWebViewClient(new WebViewClient());
        webView.setWebChromeClient(new WebChromeClient());
        webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");

        rootLayout.addView(webView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));
        setContentView(rootLayout);

        applySystemBarPadding(rootLayout);
        updateSystemBars(false);
        ReminderHelper.ensureChannel(this);

        webView.loadUrl("file:///android_asset/www/index.html");
    }

    private void applySystemBarPadding(final View root) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets bars = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()
                );
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsets.CONSUMED;
            });
        } else {
            root.setFitsSystemWindows(true);
        }
    }

    private void updateSystemBars(final boolean isDark) {
        runOnUiThread(() -> {
            Window window = getWindow();
            int bg = Color.parseColor(isDark ? "#0A101D" : "#FFFFFF");
            window.setStatusBarColor(bg);
            window.setNavigationBarColor(bg);
            if (rootLayout != null) {
                rootLayout.setBackgroundColor(bg);
            }
            if (webView != null) {
                webView.setBackgroundColor(Color.parseColor(isDark ? "#0A101D" : "#F4F7F9"));
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                WindowInsetsController ctrl = window.getInsetsController();
                if (ctrl != null) {
                    int flags = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                            | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                    ctrl.setSystemBarsAppearance(isDark ? 0 : flags, flags);
                }
            } else {
                int vis = window.getDecorView().getSystemUiVisibility();
                if (isDark) {
                    vis &= ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        vis &= ~View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                    }
                } else {
                    vis |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        vis |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                    }
                }
                window.getDecorView().setSystemUiVisibility(vis);
            }
        });
    }

    @Override
    public void onBackPressed() {
        if (webView != null) {
            webView.evaluateJavascript(
                    "(function(){ return window.__norcetHandleBack ? window.__norcetHandleBack() : false; })()",
                    value -> {
                        if (!"true".equals(value)) {
                            MainActivity.super.onBackPressed();
                        }
                    }
            );
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);

        if (requestCode == REQ_EXPORT_JSON) {
            if (resultCode == RESULT_OK && data != null && data.getData() != null && pendingExportJson != null) {
                Uri uri = data.getData();
                try (OutputStream out = getContentResolver().openOutputStream(uri)) {
                    if (out != null) {
                        out.write(pendingExportJson.getBytes(StandardCharsets.UTF_8));
                        out.flush();
                    }
                    evalExportCallback(true, "Backup file save ho gayi!");
                } catch (Exception e) {
                    evalExportCallback(false, "Backup save failed: " + e.getMessage());
                }
            } else {
                evalExportCallback(false, "Export cancelled.");
            }
            pendingExportJson = null;
        } else if (requestCode == REQ_IMPORT_JSON) {
            if (resultCode == RESULT_OK && data != null && data.getData() != null) {
                Uri uri = data.getData();
                try (InputStream in = getContentResolver().openInputStream(uri)) {
                    String content = readAll(in);
                    String quoted = JSONObject.quote(content);
                    runOnUiThread(() -> webView.evaluateJavascript(
                            "window.__norcetOnImportJson && window.__norcetOnImportJson(" + quoted + ");",
                            null
                    ));
                } catch (Exception e) {
                    Toast.makeText(this, "File read failed", Toast.LENGTH_SHORT).show();
                }
            }
        }
    }

    private void evalExportCallback(boolean ok, String msg) {
        String quotedMsg = JSONObject.quote(msg);
        runOnUiThread(() -> webView.evaluateJavascript(
                "window.__norcetOnExportResult && window.__norcetOnExportResult(" + ok + "," + quotedMsg + ");",
                null
        ));
    }

    private String readAll(InputStream in) throws Exception {
        if (in == null) return "";
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        byte[] buf = new byte[4096];
        int len;
        while ((len = in.read(buf)) != -1) {
            bos.write(buf, 0, len);
        }
        return bos.toString(StandardCharsets.UTF_8.name());
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
        }
        super.onDestroy();
    }

    private class AndroidBridge {

        @JavascriptInterface
        public String loadData() {
            File f = new File(getFilesDir(), DATA_FILE);
            if (!f.exists()) return "";
            try (FileInputStream fis = new FileInputStream(f);
                 BufferedReader br = new BufferedReader(new InputStreamReader(fis, StandardCharsets.UTF_8))) {
                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = br.readLine()) != null) {
                    sb.append(line).append('\n');
                }
                return sb.toString();
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public boolean saveData(String json) {
            if (json == null) return false;
            File tmp = new File(getFilesDir(), DATA_FILE + ".tmp");
            File dest = new File(getFilesDir(), DATA_FILE);
            try (FileOutputStream fos = new FileOutputStream(tmp)) {
                fos.write(json.getBytes(StandardCharsets.UTF_8));
                fos.getFD().sync();
            } catch (Exception e) {
                return false;
            }
            return tmp.renameTo(dest);
        }

        @JavascriptInterface
        public void setTheme(boolean isDark) {
            updateSystemBars(isDark);
        }

        @JavascriptInterface
        public void vibrate(int ms) {
            try {
                Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
                if (v == null || !v.hasVibrator()) return;
                long dur = Math.max(5, Math.min(80, ms));
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    v.vibrate(VibrationEffect.createOneShot(dur, VibrationEffect.DEFAULT_AMPLITUDE));
                } else {
                    v.vibrate(dur);
                }
            } catch (Exception ignored) {}
        }

        @JavascriptInterface
        public void exportJson(String json, String fileName) {
            pendingExportJson = json;
            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                    intent.addCategory(Intent.CATEGORY_OPENABLE);
                    intent.setType("application/json");
                    intent.putExtra(Intent.EXTRA_TITLE, fileName != null ? fileName : "norcet-tracker-backup.json");
                    startActivityForResult(intent, REQ_EXPORT_JSON);
                } catch (Exception e) {
                    evalExportCallback(false, "File manager open nahi hua.");
                }
            });
        }

        @JavascriptInterface
        public void importJson() {
            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    intent.addCategory(Intent.CATEGORY_OPENABLE);
                    intent.setType("*/*");
                    intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/json", "text/plain"});
                    startActivityForResult(intent, REQ_IMPORT_JSON);
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "File picker open nahi hua.", Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public void shareText(String text) {
            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent(Intent.ACTION_SEND);
                    intent.setType("text/plain");
                    intent.putExtra(Intent.EXTRA_SUBJECT, "NORCET Study Progress");
                    intent.putExtra(Intent.EXTRA_TEXT, text);
                    startActivity(Intent.createChooser(intent, "Share Progress"));
                } catch (Exception ignored) {}
            });
        }

        @JavascriptInterface
        public boolean hasNotificationPermission() {
            return hasNotifPerm();
        }

        @JavascriptInterface
        public void requestNotificationPermission() {
            runOnUiThread(() -> {
                if (hasNotifPerm()) {
                    evalNotifPermCallback(true);
                } else if (Build.VERSION.SDK_INT >= 33) {
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF_PERM);
                } else {
                    evalNotifPermCallback(true);
                }
            });
        }

        @JavascriptInterface
        public boolean setReminders(
                boolean enabled1, int hour1, int min1,
                boolean enabled2, int hour2, int min2,
                String customMsg
        ) {
            ReminderHelper.saveConfig(MainActivity.this, enabled1, hour1, min1, enabled2, hour2, min2, customMsg);
            ReminderHelper.scheduleAll(MainActivity.this);
            if ((enabled1 || enabled2) && !hasNotifPerm() && Build.VERSION.SDK_INT >= 33) {
                runOnUiThread(() ->
                        requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF_PERM)
                );
                return false;
            }
            return true;
        }

        @JavascriptInterface
        public void testNotification(String customMsg) {
            runOnUiThread(() -> {
                if (!hasNotifPerm() && Build.VERSION.SDK_INT >= 33) {
                    pendingTestMsg = customMsg != null ? customMsg : "";
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF_PERM);
                    return;
                }
                String[] msg = ReminderHelper.buildSmartMessage(MainActivity.this, customMsg);
                ReminderHelper.showNotification(MainActivity.this, msg[0], msg[1], ReminderHelper.NOTIF_ID_TEST);
                Toast.makeText(MainActivity.this, "Test reminder bhej diya!", Toast.LENGTH_SHORT).show();
            });
        }
    }

    private boolean hasNotifPerm() {
        if (Build.VERSION.SDK_INT >= 33) {
            return checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
        }
        return true;
    }

    private void evalNotifPermCallback(boolean granted) {
        if (webView == null) return;
        runOnUiThread(() -> webView.evaluateJavascript(
                "window.__norcetOnNotifPerm && window.__norcetOnNotifPerm(" + granted + ");",
                null
        ));
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_NOTIF_PERM) {
            boolean granted = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
            if (granted) {
                ReminderHelper.scheduleAll(this);
                if (pendingTestMsg != null) {
                    String[] msg = ReminderHelper.buildSmartMessage(this, pendingTestMsg);
                    ReminderHelper.showNotification(this, msg[0], msg[1], ReminderHelper.NOTIF_ID_TEST);
                    Toast.makeText(this, "Test reminder bhej diya!", Toast.LENGTH_SHORT).show();
                }
            }
            pendingTestMsg = null;
            evalNotifPermCallback(granted);
        }
    }
}
