/**
 * Web platform compatibility fixes for React Native Web.
 * Must be imported at the top of App.js before any other imports.
 */
import { Platform, Alert } from 'react-native';

if (Platform.OS === 'web') {
  // Fix Alert.alert for web: create a custom modal dialog
  // React Native Web's Alert.alert only supports single-button alerts on web.
  // This polyfill adds proper multi-button support with a modal overlay.
  const originalAlert = Alert.alert;

  Alert.alert = (title, message, buttons, options) => {
    if (!buttons || buttons.length <= 1) {
      // Single button or no buttons: use native confirm/alert
      if (message) {
        window.alert(`${title}\n\n${message}`);
      } else {
        window.alert(title);
      }
      return;
    }

    // Multiple buttons: create a custom modal
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:999999;display:flex;align-items:center;justify-content:center;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';

    const dialog = document.createElement('div');
    dialog.style.cssText = 'background:white;border-radius:16px;padding:24px;width:300px;max-width:90vw;box-shadow:0 20px 60px rgba(0,0,0,0.3);';

    const titleEl = document.createElement('div');
    titleEl.style.cssText = 'font-size:18px;font-weight:700;color:#2D3436;margin-bottom:8px;text-align:center;';
    titleEl.textContent = title;
    dialog.appendChild(titleEl);

    if (message) {
      const msgEl = document.createElement('div');
      msgEl.style.cssText = 'font-size:14px;color:#636E72;margin-bottom:20px;text-align:center;line-height:1.5;white-space:pre-line;';
      msgEl.textContent = message;
      dialog.appendChild(msgEl);
    }

    const btnContainer = document.createElement('div');
    btnContainer.style.cssText = 'display:flex;gap:10px;justify-content:center;';

    buttons.forEach((btn) => {
      const btnEl = document.createElement('button');
      const isCancel = btn.style === 'cancel';
      const isDestructive = btn.style === 'destructive';

      btnEl.style.cssText = isCancel
        ? 'flex:1;padding:10px 16px;border-radius:12px;border:1px solid #E8E8EE;background:white;color:#636E72;font-size:15px;font-weight:600;cursor:pointer;'
        : isDestructive
          ? 'flex:1;padding:10px 16px;border-radius:12px;border:none;background:#FF6B6B;color:white;font-size:15px;font-weight:600;cursor:pointer;'
          : 'flex:1;padding:10px 16px;border-radius:12px;border:none;background:#4A90D9;color:white;font-size:15px;font-weight:600;cursor:pointer;';

      btnEl.textContent = btn.text || 'OK';

      btnEl.addEventListener('click', () => {
        document.body.removeChild(overlay);
        if (btn.onPress) btn.onPress();
      });

      btnContainer.appendChild(btnEl);
    });

    dialog.appendChild(btnContainer);
    overlay.appendChild(dialog);

    // Close on overlay click
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        document.body.removeChild(overlay);
        // Find cancel button
        const cancelBtn = buttons.find(b => b.style === 'cancel');
        if (cancelBtn && cancelBtn.onPress) cancelBtn.onPress();
      }
    });

    document.body.appendChild(overlay);
  };
}
