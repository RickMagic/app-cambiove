package com.cuantove.app.notifications;

import android.content.Context;
import android.content.SharedPreferences;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import java.util.concurrent.TimeUnit;

public final class NotificationPrefs {

    private static final String PREFS_NAME = "cuantove_notifications";
    private static final String UNIQUE_WORK_NAME = "cuantove_rates_sync";

    private static final String KEY_ENABLED = "enabled";
    private static final String KEY_MUTED = "muted";
    private static final String KEY_NOTIFY_BCV = "notify_bcv";
    private static final String KEY_NOTIFY_UPDATES = "notify_updates";
    private static final String KEY_HAS_ASKED_PERMISSION = "has_asked_permission";
    private static final String KEY_LAST_BCV_USD = "last_bcv_usd";
    private static final String KEY_LAST_BCV_EUR = "last_bcv_eur";
    private static final String KEY_LAST_UPDATE_CHECK_MS = "last_update_check_ms";
    private static final String KEY_LAST_NOTIFIED_VERSION = "last_notified_version";

    private NotificationPrefs() {}

    private static SharedPreferences prefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    public static boolean isEnabled(Context context) {
        return prefs(context).getBoolean(KEY_ENABLED, false);
    }

    public static boolean isMuted(Context context) {
        return prefs(context).getBoolean(KEY_MUTED, false);
    }

    public static boolean isNotifyBcv(Context context) {
        return prefs(context).getBoolean(KEY_NOTIFY_BCV, true);
    }

    public static boolean isNotifyUpdates(Context context) {
        return prefs(context).getBoolean(KEY_NOTIFY_UPDATES, true);
    }

    public static boolean hasAskedPermission(Context context) {
        return prefs(context).getBoolean(KEY_HAS_ASKED_PERMISSION, false);
    }

    public static void markAskedPermission(Context context) {
        prefs(context).edit().putBoolean(KEY_HAS_ASKED_PERMISSION, true).apply();
    }

    public static void saveUserPrefs(
        Context context,
        boolean enabled,
        boolean muted,
        boolean notifyBcv,
        boolean notifyUpdates
    ) {
        prefs(context)
            .edit()
            .putBoolean(KEY_ENABLED, enabled)
            .putBoolean(KEY_MUTED, muted)
            .putBoolean(KEY_NOTIFY_BCV, notifyBcv)
            .putBoolean(KEY_NOTIFY_UPDATES, notifyUpdates)
            .apply();
    }

    public static double getLastBcvUsd(Context context) {
        return parseStoredDouble(prefs(context).getString(KEY_LAST_BCV_USD, null));
    }

    public static double getLastBcvEur(Context context) {
        return parseStoredDouble(prefs(context).getString(KEY_LAST_BCV_EUR, null));
    }

    public static void saveLastBcvRates(Context context, double usd, double eur) {
        SharedPreferences.Editor editor = prefs(context).edit();
        if (usd > 0d && Double.isFinite(usd)) {
            editor.putString(KEY_LAST_BCV_USD, Double.toString(usd));
        }
        if (eur > 0d && Double.isFinite(eur)) {
            editor.putString(KEY_LAST_BCV_EUR, Double.toString(eur));
        }
        editor.apply();
    }

    public static long getLastUpdateCheckMs(Context context) {
        return prefs(context).getLong(KEY_LAST_UPDATE_CHECK_MS, 0L);
    }

    public static void setLastUpdateCheckMs(Context context, long timestampMs) {
        prefs(context).edit().putLong(KEY_LAST_UPDATE_CHECK_MS, timestampMs).apply();
    }

    public static String getLastNotifiedVersion(Context context) {
        return prefs(context).getString(KEY_LAST_NOTIFIED_VERSION, "");
    }

    public static void setLastNotifiedVersion(Context context, String version) {
        prefs(context).edit().putString(KEY_LAST_NOTIFIED_VERSION, version).apply();
    }

    public static void scheduleOrCancelWork(Context context) {
        Context appContext = context.getApplicationContext();
        WorkManager workManager = WorkManager.getInstance(appContext);

        boolean shouldRun =
            isEnabled(appContext)
            && (isNotifyBcv(appContext) || isNotifyUpdates(appContext))
            && NotificationHelper.hasNotificationPermission(appContext);

        if (!shouldRun) {
            workManager.cancelUniqueWork(UNIQUE_WORK_NAME);
            return;
        }

        NotificationHelper.ensureChannels(appContext);

        Constraints constraints = new Constraints.Builder()
            .setRequiredNetworkType(NetworkType.CONNECTED)
            .build();

        PeriodicWorkRequest request = new PeriodicWorkRequest.Builder(
            RatesSyncWorker.class,
            15,
            TimeUnit.MINUTES
        )
            .setConstraints(constraints)
            .build();

        workManager.enqueueUniquePeriodicWork(
            UNIQUE_WORK_NAME,
            ExistingPeriodicWorkPolicy.UPDATE,
            request
        );
    }

    private static double parseStoredDouble(String raw) {
        if (raw == null || raw.isEmpty()) return 0d;
        try {
            double val = Double.parseDouble(raw);
            return Double.isFinite(val) && val > 0d ? val : 0d;
        } catch (NumberFormatException ignored) {
            return 0d;
        }
    }
}
