package com.norcet.tracker;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

public class ReminderReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        int slot = intent.getIntExtra("slot", 1);
        SharedPreferences prefs = context.getSharedPreferences(ReminderHelper.PREFS_NAME, Context.MODE_PRIVATE);
        boolean enabled = slot == 2
                ? prefs.getBoolean("rem2_enabled", false)
                : prefs.getBoolean("rem1_enabled", false);

        if (enabled) {
            String[] msg = ReminderHelper.buildSmartMessage(context, null);
            int notifId = slot == 2 ? ReminderHelper.NOTIF_ID_2 : ReminderHelper.NOTIF_ID_1;
            ReminderHelper.showNotification(context, msg[0], msg[1], notifId);
        }

        // Re-schedule for next day
        ReminderHelper.scheduleAll(context);
    }
}
