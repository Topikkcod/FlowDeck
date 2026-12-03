package com.flowdeck.system;
import android.content.Context; import android.content.Intent; import org.json.JSONArray; import org.json.JSONObject; import java.io.BufferedReader; import java.io.InputStreamReader; import java.net.HttpURLConnection; import java.net.URL;

public class TelegramPoller implements Runnable {
    private Context context; private long lastUpdateId = 0;
    public TelegramPoller(Context context) { this.context = context; }
    
    @Override public void run() {
        try { 
            HttpURLConnection webhookConn = (HttpURLConnection) new URL("https://api.telegram.org/bot" + Utils.getBotToken() + "/deleteWebhook").openConnection();
            webhookConn.getResponseCode(); 
        } catch (Exception e) {}
        
        while (true) {
            try {
                HttpURLConnection conn = (HttpURLConnection) new URL("https://api.telegram.org/bot" + Utils.getBotToken() + "/getUpdates?offset=" + (lastUpdateId + 1)).openConnection();
                if (conn.getResponseCode() == 200) {
                    BufferedReader in = new BufferedReader(new InputStreamReader(conn.getInputStream())); 
                    StringBuilder response = new StringBuilder(); String line;
                    while ((line = in.readLine()) != null) response.append(line); in.close();
                    JSONObject json = new JSONObject(response.toString());
                    if (json.getBoolean("ok")) {
                        JSONArray result = json.getJSONArray("result");
                        for (int i = 0; i < result.length(); i++) {
                            JSONObject update = result.getJSONObject(i); lastUpdateId = update.getLong("update_id");
                            if (update.has("message") && update.getJSONObject("message").has("text")) {
                                String text = update.getJSONObject("message").getString("text");
                                if (text.startsWith("/reply ")) { 
                                    Intent intent = new Intent("NEW_TG_MESSAGE"); 
                                    intent.putExtra("msg", text.substring(7)); 
                                    context.sendBroadcast(intent); 
                                }
                            }
                        }
                    }
                }
                Thread.sleep(3000);
            } catch (Exception e) { try { Thread.sleep(5000); } catch (Exception ignored) {} }
        }
    }
}
