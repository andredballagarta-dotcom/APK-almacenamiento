import { useEffect, useMemo, useRef, useState } from 'react';
import api from '../api/client';

const POLL_MS = 5000;
const POPUP_MS = 7000;

function playNotificationSound() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.15, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    gain.connect(ctx.destination);

    const frequencies = [880, 1174];
    frequencies.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + index * 0.12);
      osc.connect(gain);
      osc.start(now + index * 0.12);
      osc.stop(now + 0.22 + index * 0.12);
    });

    setTimeout(() => ctx.close().catch(() => {}), 800);
  } catch {
    // silencio si el navegador bloquea audio automático
  }
}

export default function NotificationCenter() {
  const [items, setItems] = useState([]);
  const [visible, setVisible] = useState([]);
  const knownIdsRef = useRef(new Set());
  const readyRef = useRef(false);
  const timersRef = useRef(new Map());

  useEffect(() => {
    let cancelled = false;

    const clearTimer = (id) => {
      const timer = timersRef.current.get(id);
      if (timer) {
        clearTimeout(timer);
        timersRef.current.delete(id);
      }
    };

    const dismiss = (id) => {
      clearTimer(id);
      setVisible((prev) => prev.filter((item) => item.id_notificacion !== id));
    };

    const scheduleDismiss = (notification) => {
      clearTimer(notification.id_notificacion);
      const timer = setTimeout(() => dismiss(notification.id_notificacion), POPUP_MS);
      timersRef.current.set(notification.id_notificacion, timer);
    };

    const fetchNotifications = async () => {
      try {
        const { data } = await api.get('/notificaciones');
        if (cancelled) return;
        setItems(Array.isArray(data) ? data : []);
        const unread = (Array.isArray(data) ? data : []).filter((item) => !item.leida);
        const unreadIds = new Set(unread.map((item) => item.id_notificacion));

        if (!readyRef.current) {
          knownIdsRef.current = unreadIds;
          readyRef.current = true;
          return;
        }

        const newUnread = unread.filter((item) => !knownIdsRef.current.has(item.id_notificacion));
        if (newUnread.length) {
          setVisible((prev) => {
            const existingIds = new Set(prev.map((item) => item.id_notificacion));
            const next = [...prev];
            newUnread.forEach((item) => {
              if (!existingIds.has(item.id_notificacion)) next.unshift(item);
              scheduleDismiss(item);
            });
            return next.slice(0, 4);
          });
          playNotificationSound();
        }

        knownIdsRef.current = unreadIds;
      } catch {
        // no romper la interfaz si falla el polling
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, POLL_MS);

    return () => {
      cancelled = true;
      clearInterval(interval);
      timersRef.current.forEach((timer) => clearTimeout(timer));
      timersRef.current.clear();
    };
  }, []);

  const unreadCount = useMemo(() => items.filter((item) => !item.leida).length, [items]);

  return (
    <>
      <div className="notif-bell" title={`Notificaciones pendientes: ${unreadCount}`}>
        <span className="notif-bell-icon">🔔</span>
        <span className="notif-bell-count">{unreadCount}</span>
      </div>
      <div className="notif-stack" aria-live="polite" aria-atomic="true">
        {visible.map((item) => (
          <div key={item.id_notificacion} className={`notif-toast ${item.tipo || 'info'}`}>
            <button className="notif-close" onClick={() => setVisible((prev) => prev.filter((n) => n.id_notificacion !== item.id_notificacion))} aria-label="Cerrar notificación">×</button>
            <div className="notif-title">{item.titulo}</div>
            <div className="notif-message">{item.mensaje}</div>
            <div className="notif-meta">{new Date(item.creada_en).toLocaleString('es-CO')}</div>
          </div>
        ))}
      </div>
    </>
  );
}
