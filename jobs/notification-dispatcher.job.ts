export async function runNotificationDispatcherJob() {
  return {
    job: 'notification-dispatcher',
    status: 'stubbed',
    scheduledFor: '*/5 * * * *'
  };
}

if (import.meta.main) {
  runNotificationDispatcherJob().then((result) => {
    console.log(JSON.stringify(result, null, 2));
  });
}