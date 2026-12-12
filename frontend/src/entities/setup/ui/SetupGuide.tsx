import styles from '@frontend/entities/setup/styles/setup-card.module.css';
export function SetupGuide({ channel }: { channel: 'telegram' | 'vk' }) {
  const telegram = channel === 'telegram';
  return (
    <div className={styles.guide}>
      <p>
        {telegram
          ? 'Попросите владельца бота подключить группу сотрудников с включёнными темами. После подключения отправьте боту тестовый вопрос и проверьте, что в группе появилась новая тема.'
          : 'Попросите владельца сообщества подключить сообщения. Затем напишите сообществу и проверьте, что вопрос пришёл в группу Telegram.'}
      </p>
      <strong id={channel + '-owner'}>
        {telegram ? 'Для владельца бота' : 'Для владельца сообщества'}
      </strong>
    </div>
  );
}
