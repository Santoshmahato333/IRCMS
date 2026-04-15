export async function runDailyScoreSnapshotJob() {
  return {
    job: 'daily-score-snapshot',
    status: 'stubbed',
    scheduledFor: '15 18 * * *'
  };
}

if (import.meta.main) {
  runDailyScoreSnapshotJob().then((result) => {
    console.log(JSON.stringify(result, null, 2));
  });
}