package com.cuantove.app;

import android.content.Intent;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.Window;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import com.cuantove.app.notifications.CuantoNotificationsPlugin;
import com.cuantove.app.notifications.NotificationHelper;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(CuantoNotificationsPlugin.class);
        super.onCreate(savedInstanceState);

        NotificationHelper.ensureChannels(this);
        forwardNotificationIntent(getIntent());

        Window window = getWindow();
        // Pantalla completa real edge-to-edge en todos los Android (7 a 16+)
        WindowCompat.setDecorFitsSystemWindows(window, false);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams params = window.getAttributes();
            params.layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            window.setAttributes(params);
        }

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.VANILLA_ICE_CREAM) {
            window.setStatusBarColor(Color.TRANSPARENT);
            window.setNavigationBarColor(Color.TRANSPARENT);
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        forwardNotificationIntent(intent);
    }

    private void forwardNotificationIntent(Intent intent) {
        if (intent == null) return;
        String action = intent.getStringExtra(NotificationHelper.EXTRA_ACTION);
        if (action != null && !action.isEmpty()) {
            CuantoNotificationsPlugin.handleIncomingAction(action);
            intent.removeExtra(NotificationHelper.EXTRA_ACTION);
        }
    }
}
