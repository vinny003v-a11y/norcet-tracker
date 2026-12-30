package com.norcet.tracker;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

public class ReminderHelper {

    public static final String PREFS_NAME = "norcet_prefs";
    public static final String CHANNEL_ID = "norcet_daily_reminders";
    public static final String DATA_FILE = "norcet_tracker_data.json";

    public static final int REQ_ALARM_1 = 2001;
    public static final int REQ_ALARM_2 = 2002;
    public static final int NOTIF_ID_1 = 3001;
    public static final int NOTIF_ID_2 = 3002;
    public static final int NOTIF_ID_TEST = 3099;

    public static void ensureChannel(Context ctx) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            NotificationChannel ch = new NotificationChannel(
                    CHANNEL_ID,
                    "Daily Study Reminders",
                    NotificationManager.IMPORTANCE_HIGH
            );
            ch.setDescription("NORCET daily lecture goal and chapter deadline reminders");
            ch.enableLights(true);
            ch.setLightColor(Color.parseColor("#0F766E"));
            ch.enableVibration(true);
            nm.createNotificationChannel(ch);
        }
    }

    public static void saveConfig(
            Context ctx,
            boolean enabled1, int hour1, int min1,
            boolean enabled2, int hour2, int min2,
            String customMsg
    ) {
        SharedPreferences.Editor ed = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit();
        ed.putBoolean("rem1_enabled", enabled1);
        ed.putInt("rem1_hour", clamp(hour1, 0, 23));
        ed.putInt("rem1_min", clamp(min1, 0, 59));
        ed.putBoolean("rem2_enabled", enabled2);
        ed.putInt("rem2_hour", clamp(hour2, 0, 23));
        ed.putInt("rem2_min", clamp(min2, 0, 59));
        ed.putString("rem_msg", customMsg != null ? customMsg.trim() : "");
        ed.apply();
    }

    public static void scheduleAll(Context ctx) {
        ensureChannel(ctx);
        SharedPreferences prefs = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        cancelSlot(ctx, REQ_ALARM_1, 1);
        cancelSlot(ctx, REQ_ALARM_2, 2);

        if (prefs.getBoolean("rem1_enabled", false)) {
            scheduleSlot(ctx, REQ_ALARM_1, 1, prefs.getInt("rem1_hour", 20), prefs.getInt("rem1_min", 0));
        }
        if (prefs.getBoolean("rem2_enabled", false)) {
            scheduleSlot(ctx, REQ_ALARM_2, 2, prefs.getInt("rem2_hour", 8), prefs.getInt("rem2_min", 0));
        }
    }

    private static void cancelSlot(Context ctx, int reqCode, int slot) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = buildAlarmIntent(ctx, reqCode, slot);
        am.cancel(pi);
    }

    private static void scheduleSlot(Context ctx, int reqCode, int slot, int hour, int min) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;

        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, clamp(hour, 0, 23));
        cal.set(Calendar.MINUTE, clamp(min, 0, 59));
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        if (cal.getTimeInMillis() <= System.currentTimeMillis() + 5000L) {
            cal.add(Calendar.DAY_OF_YEAR, 1);
        }

        PendingIntent pi = buildAlarmIntent(ctx, reqCode, slot);
        long triggerAt = cal.getTimeInMillis();

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                if (am.canScheduleExactAlarms()) {
                    am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi);
                } else {
                    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi);
                }
            } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi);
            } else {
                am.set(AlarmManager.RTC_WAKEUP, triggerAt, pi);
            }
        } catch (SecurityException se) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi);
            } else {
                am.set(AlarmManager.RTC_WAKEUP, triggerAt, pi);
            }
        }
    }

    private static PendingIntent buildAlarmIntent(Context ctx, int reqCode, int slot) {
        Intent intent = new Intent(ctx, ReminderReceiver.class);
        intent.putExtra("slot", slot);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        return PendingIntent.getBroadcast(ctx, reqCode, intent, flags);
    }

    public static void showNotification(Context ctx, String title, String body, int notifId) {
        ensureChannel(ctx);
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        Intent openIntent = new Intent(ctx, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        PendingIntent contentPi = PendingIntent.getActivity(ctx, notifId, openIntent, flags);

        Notification.Builder builder;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            builder = new Notification.Builder(ctx, CHANNEL_ID);
        } else {
            builder = new Notification.Builder(ctx);
            builder.setPriority(Notification.PRIORITY_HIGH);
            builder.setDefaults(Notification.DEFAULT_ALL);
        }

        builder.setSmallIcon(R.drawable.ic_stat_norcet)
                .setColor(Color.parseColor("#0F766E"))
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setContentIntent(contentPi)
                .setAutoCancel(true);

        nm.notify(notifId, builder.build());
    }

    public static String[] buildSmartMessage(Context ctx, String customOverride) {
        SharedPreferences prefs = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String customMsg = customOverride != null ? customOverride.trim() : prefs.getString("rem_msg", "").trim();

        String examName = "NORCET";
        int dailyGoal = 4;
        int todayDone = 0;
        int totalDone = 0;
        int totalAll = 0;
        int dueTodayOrOverdue = 0;
        String firstDueName = "";

        try {
            File f = new File(ctx.getFilesDir(), DATA_FILE);
            if (f.exists()) {
                StringBuilder sb = new StringBuilder();
                try (FileInputStream fis = new FileInputStream(f);
                     BufferedReader br = new BufferedReader(new InputStreamReader(fis, StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = br.readLine()) != null) sb.append(line);
                }
                JSONObject root = new JSONObject(sb.toString());
                JSONObject settings = root.optJSONObject("settings");
                if (settings != null) {
                    examName = settings.optString("examName", "NORCET");
                    dailyGoal = Math.max(1, settings.optInt("dailyGoal", 4));
                }
                String todayKey = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
                JSONObject activity = root.optJSONObject("activity");
                if (activity != null) {
                    todayDone = activity.optInt(todayKey, 0);
                }
                JSONArray subjects = root.optJSONArray("subjects");
                if (subjects != null) {
                    for (int i = 0; i < subjects.length(); i++) {
                        JSONObject sub = subjects.optJSONObject(i);
                        if (sub == null) continue;
                        JSONArray chs = sub.optJSONArray("chapters");
                        if (chs == null) continue;
                        for (int j = 0; j < chs.length(); j++) {
                            JSONObject ch = chs.optJSONObject(j);
                            if (ch == null) continue;
                            JSONArray lecs = ch.optJSONArray("lectures");
                            int chTotal = ch.optInt("totalLectures", lecs != null ? lecs.length() : 0);
                            int chDone = 0;
                            if (lecs != null) {
                                for (int k = 0; k < lecs.length(); k++) {
                                    JSONObject l = lecs.optJSONObject(k);
                                    if (l != null && l.optBoolean("done", false)) chDone++;
                                }
                            }
                            totalAll += chTotal;
                            totalDone += chDone;
                            String tDate = ch.optString("targetDate", "");
                            if (!tDate.isEmpty() && chDone < chTotal && tDate.compareTo(todayKey) <= 0) {
                                dueTodayOrOverdue++;
                                if (firstDueName.isEmpty()) firstDueName = ch.optString("name", "");
                            }
                        }
                    }
                }
            }
        } catch (Exception ignored) {}

        int leftToday = Math.max(0, dailyGoal - todayDone);
        String title = examName + " Study Reminder";
        StringBuilder body = new StringBuilder();
        if (!customMsg.isEmpty()) {
            body.append(customMsg).append("\n");
        }
        if (leftToday > 0) {
            body.append("Aaj ").append(todayDone).append("/").append(dailyGoal)
                .append(" lectures hue hain (").append(leftToday).append(" baaki).");
        } else {
            body.append("Shabash! Aaj ka target ").append(todayDone).append("/").append(dailyGoal)
                .append(" complete ho gaya!");
        }
        if (totalAll > 0) {
            body.append(" Overall: ").append(totalDone).append("/").append(totalAll).append(".");
        }
        if (dueTodayOrOverdue > 0) {
            body.append(" Deadline alert: ").append(firstDueName);
            if (dueTodayOrOverdue > 1) body.append(" (+").append(dueTodayOrOverdue - 1).append(" more)");
            body.append(".");
        }
        return new String[]{title, body.toString()};
    }

    private static int clamp(int v, int lo, int hi) {
        return Math.max(lo, Math.min(hi, v));
    }
}
