package com.cuantove.app.notifications;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import com.cuantove.app.MainActivity;
import com.cuantove.app.R;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.util.Locale;

public final class NotificationHelper {

    public static final String CHANNEL_RATES_BCV = "cuantove_rates_bcv";
    public static final String CHANNEL_RATES_BCV_SILENT = "cuantove_rates_bcv_silent";
    public static final String CHANNEL_UPDATES = "cuantove_updates";
    public static final String CHANNEL_UPDATES_SILENT = "cuantove_updates_silent";

    public static final String EXTRA_ACTION = "cuantove_action";
    public static final String ACTION_OPEN_RATES = "open_rates";
    public static final String ACTION_OPEN_UPDATE = "open_update";

    private static final int NOTIFICATION_ID_RATES = 1001;
    private static final int NOTIFICATION_ID_UPDATE = 1002;
    private static final int NOTIFICATION_ID_TEST = 1003;

    private NotificationHelper() {}

    public static boolean hasNotificationPermission(Context context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            return ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED;
        }
        return NotificationManagerCompat.from(context).areNotificationsEnabled();
    }

    public static void ensureChannels(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;

        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (manager == null) return;

        NotificationChannel bcvChannel = new NotificationChannel(
            CHANNEL_RATES_BCV,
            "Tasas oficiales (BCV y Euro)",
            NotificationManager.IMPORTANCE_HIGH
        );
        bcvChannel.setDescription("Avisos cuando cambia la tasa oficial del Dólar o Euro BCV");
        manager.createNotificationChannel(bcvChannel);

        NotificationChannel bcvSilentChannel = new NotificationChannel(
            CHANNEL_RATES_BCV_SILENT,
            "Tasas oficiales (en silencio)",
            NotificationManager.IMPORTANCE_LOW
        );
        bcvSilentChannel.setDescription("Avisos silenciosos de cambios en Dólar o Euro BCV");
        bcvSilentChannel.setSound(null, null);
        bcvSilentChannel.enableVibration(false);
        manager.createNotificationChannel(bcvSilentChannel);

        NotificationChannel updatesChannel = new NotificationChannel(
            CHANNEL_UPDATES,
            "Actualizaciones de CuantoVE",
            NotificationManager.IMPORTANCE_DEFAULT
        );
        updatesChannel.setDescription("Aviso cuando hay una nueva versión disponible en GitHub");
        manager.createNotificationChannel(updatesChannel);

        NotificationChannel updatesSilentChannel = new NotificationChannel(
            CHANNEL_UPDATES_SILENT,
            "Actualizaciones (en silencio)",
            NotificationManager.IMPORTANCE_LOW
        );
        updatesSilentChannel.setDescription("Avisos silenciosos de nuevas versiones de CuantoVE");
        updatesSilentChannel.setSound(null, null);
        updatesSilentChannel.enableVibration(false);
        manager.createNotificationChannel(updatesSilentChannel);
    }

    public static void showRateChangeNotification(
        Context context,
        boolean muted,
        boolean usdChanged,
        double newUsd,
        double prevUsd,
        boolean eurChanged,
        double newEur,
        double prevEur
    ) {
        if (!hasNotificationPermission(context)) return;
        ensureChannels(context);

        String title;
        String body;

        if (usdChanged && eurChanged) {
            title = "Nueva tasa oficial BCV";
            String usdDelta = formatPercentDelta(newUsd, prevUsd);
            String eurDelta = formatPercentDelta(newEur, prevEur);
            body = "USD: Bs " + formatVes(newUsd) + (usdDelta.isEmpty() ? "" : " (" + usdDelta + ")")
                + " · EUR: Bs " + formatVes(newEur) + (eurDelta.isEmpty() ? "" : " (" + eurDelta + ")");
        } else if (usdChanged) {
            title = "Nuevo Dólar BCV · Bs " + formatVes(newUsd);
            body = buildSingleDeltaBody(newUsd, prevUsd);
        } else {
            title = "Nuevo Euro BCV · Bs " + formatVes(newEur);
            body = buildSingleDeltaBody(newEur, prevEur);
        }

        String channelId = muted ? CHANNEL_RATES_BCV_SILENT : CHANNEL_RATES_BCV;
        int priority = muted ? NotificationCompat.PRIORITY_LOW : NotificationCompat.PRIORITY_HIGH;

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.ic_stat_cuantove)
            .setColor(0xFF007AFF)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(priority)
            .setCategory(NotificationCompat.CATEGORY_STATUS)
            .setAutoCancel(true)
            .setSilent(muted)
            .setContentIntent(buildOpenAppIntent(context, ACTION_OPEN_RATES, NOTIFICATION_ID_RATES));

        try {
            NotificationManagerCompat.from(context).notify(NOTIFICATION_ID_RATES, builder.build());
        } catch (SecurityException ignored) {
            // El permiso fue revocado mientras se construía la notificación
        }
    }

    public static void showUpdateAvailableNotification(
        Context context,
        boolean muted,
        String newVersion
    ) {
        if (!hasNotificationPermission(context)) return;
        ensureChannels(context);

        String title = "CuantoVE v" + newVersion + " disponible";
        String body = "Nueva actualización lista · Toca para ver novedades y descargar";
        String channelId = muted ? CHANNEL_UPDATES_SILENT : CHANNEL_UPDATES;
        int priority = muted ? NotificationCompat.PRIORITY_LOW : NotificationCompat.PRIORITY_DEFAULT;

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.ic_stat_cuantove)
            .setColor(0xFF007AFF)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(priority)
            .setCategory(NotificationCompat.CATEGORY_RECOMMENDATION)
            .setAutoCancel(true)
            .setSilent(muted)
            .setContentIntent(buildOpenAppIntent(context, ACTION_OPEN_UPDATE, NOTIFICATION_ID_UPDATE));

        try {
            NotificationManagerCompat.from(context).notify(NOTIFICATION_ID_UPDATE, builder.build());
        } catch (SecurityException ignored) {
            // Ignorar si el permiso fue revocado
        }
    }

    public static boolean showTestNotification(Context context, boolean muted) {
        if (!hasNotificationPermission(context)) return false;
        ensureChannels(context);

        String title = muted
            ? "CuantoVE · Alerta en silencio activa"
            : "CuantoVE · Notificaciones activas";
        String body = muted
            ? "Recibirás avisos de nuevas tasas BCV y versiones sin sonido ni vibración."
            : "Te avisaremos en cuanto cambie el Dólar/Euro BCV o salga una nueva versión.";

        String channelId = muted ? CHANNEL_RATES_BCV_SILENT : CHANNEL_RATES_BCV;
        int priority = muted ? NotificationCompat.PRIORITY_LOW : NotificationCompat.PRIORITY_HIGH;

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.ic_stat_cuantove)
            .setColor(0xFF007AFF)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(priority)
            .setAutoCancel(true)
            .setSilent(muted)
            .setContentIntent(buildOpenAppIntent(context, ACTION_OPEN_RATES, NOTIFICATION_ID_TEST));

        try {
            NotificationManagerCompat.from(context).notify(NOTIFICATION_ID_TEST, builder.build());
            return true;
        } catch (SecurityException ignored) {
            return false;
        }
    }

    private static PendingIntent buildOpenAppIntent(Context context, String action, int requestCode) {
        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        intent.putExtra(EXTRA_ACTION, action);

        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        return PendingIntent.getActivity(context, requestCode, intent, flags);
    }

    private static String buildSingleDeltaBody(double current, double previous) {
        if (previous <= 0d) {
            return "Tasa oficial actualizada · Toca para abrir CuantoVE";
        }
        double diff = current - previous;
        String verb = diff >= 0d ? "Subió " : "Bajó ";
        String pct = formatPercentDelta(current, previous);
        String diffText = (diff >= 0d ? "+Bs " : "-Bs ") + formatVes(Math.abs(diff));
        return verb + pct + " (" + diffText + ") · Toca para abrir CuantoVE";
    }

    private static String formatPercentDelta(double current, double previous) {
        if (previous <= 0d) return "";
        double pct = ((current - previous) / previous) * 100d;
        DecimalFormatSymbols symbols = new DecimalFormatSymbols(new Locale("es", "VE"));
        symbols.setDecimalSeparator(',');
        symbols.setGroupingSeparator('.');
        DecimalFormat df = new DecimalFormat("0.00", symbols);
        return (pct >= 0d ? "+" : "-") + df.format(Math.abs(pct)) + "%";
    }

    private static String formatVes(double value) {
        DecimalFormatSymbols symbols = new DecimalFormatSymbols(new Locale("es", "VE"));
        symbols.setDecimalSeparator(',');
        symbols.setGroupingSeparator('.');
        DecimalFormat df = new DecimalFormat("#,##0.00", symbols);
        return df.format(value);
    }
}
