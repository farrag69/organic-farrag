import React from 'react';
import { BellRing } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import './NotificationPermissionDialog.css';

const NotificationPermissionDialog = () => {
  const { notificationPromptOpen, notificationPermission, enableNotifications, dismissNotificationPrompt } = useAuth();
  const { i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  if (!notificationPromptOpen) return null;

  const denied = notificationPermission === 'denied';

  return (
    <div className="npd-overlay" onClick={dismissNotificationPrompt}>
      <div className="npd-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="npd-icon">
          <BellRing size={22} />
        </div>
        <h2 className="npd-title">
          {isAr ? 'فعّل الإشعارات' : 'Enable notifications'}
        </h2>
        <p className="npd-text">
          {denied
            ? (isAr
                ? 'الإشعارات مرفوضة من المتصفح حالياً. فعّلها من إعدادات المتصفح ثم ارجع إلى التطبيق ليتم حفظ الجهاز واستقبال التنبيهات.'
                : 'Browser notifications are currently blocked. Please enable them in your browser settings, then return to the app so this device can be saved and receive alerts.')
            : (isAr
                ? 'لتصلك تحديثات الطلبات والتنبيهات المهمة، يجب تفعيل الإشعارات لهذا المتصفح.'
                : 'To receive order updates and important alerts, notifications need to be enabled for this browser.')}
        </p>
        <div className="npd-actions">
          <button className="npd-secondary" onClick={dismissNotificationPrompt}>
            {isAr ? 'لاحقاً' : 'Later'}
          </button>
          <button className="npd-primary" onClick={enableNotifications}>
            {denied ? (isAr ? 'حاول مرة أخرى' : 'Try again') : (isAr ? 'تفعيل الآن' : 'Enable now')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationPermissionDialog;
