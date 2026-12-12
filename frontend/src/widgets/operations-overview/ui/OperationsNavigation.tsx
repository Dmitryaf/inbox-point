import type { OperationsStatus } from '@frontend-common/entities/operations/model/types';
import { formatShortDateTimeWithSeconds } from '@frontend-common/shared/lib/format-date-time';
import { channelStates } from './ChannelStatusCard';
import styles from '@frontend/widgets/operations-overview/styles/operations-navigation.module.css';

function jump(id: string, label: string) {
  return (
    <a href={'#' + id} onClick={() => document.getElementById(id)?.focus()}>
      {label}
    </a>
  );
}
export function OperationsNavigation({
  status,
  hasInbox,
}: {
  status: OperationsStatus;
  hasInbox: boolean;
}) {
  const { deliveries, channels, operatorRelays, inboundEvents } = status;
  const count = deliveries.incidents.length;
  if (!hasInbox && !count) {
    return null;
  }
  return (
    <nav className={styles.navigation} aria-label="Сводка и переходы">
      {hasInbox && (
        <div>
          {(['telegram', 'vk'] as const).map((key) => {
            const [label, tone] = channelStates[channels[key].state];
            return (
              <span key={key} className={'status-pill status-pill--' + tone}>
                {key === 'vk' ? 'VK' : 'Telegram'} ·{' '}
                {status.intake[key].mode === 'paused'
                  ? 'Приём на паузе'
                  : label}
              </span>
            );
          })}
          <span>
            {status.outbound.mode === 'paused'
              ? 'Отправка на паузе'
              : !deliveries.worker.running
                ? 'Отправка остановлена'
                : 'В очереди'}{' '}
            · {deliveries.pending}
          </span>
          <time dateTime={status.observedAt}>
            {formatShortDateTimeWithSeconds(status.observedAt)}
          </time>
          {jump('overview-title', 'Состояние каналов')}
          {operatorRelays.incidents.length > 0 &&
            jump('operator-relay-incidents-title', 'Решения по темам')}
          {inboundEvents.incidents.length > 0 &&
            jump('inbound-event-incidents-title', 'Проверить входящие')}
        </div>
      )}
      {count > 0 && (
        <div className={styles.incidents}>
          <strong>
            Проблем с доставкой: {deliveries.failed}
            {deliveries.uncertain > 0 &&
              ' · нужно проверить: ' + deliveries.uncertain}
          </strong>
          {count < deliveries.failed && (
            <span>
              Показаны последние {count} из {deliveries.failed}
            </span>
          )}
          {jump('delivery-incidents-title', 'К сбоям доставки')}
        </div>
      )}
    </nav>
  );
}
