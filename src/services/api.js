export async function saveMutation(mutation) {
  const response = await fetch("/api/mutations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(mutation),
  });
  if (!response.ok) {
    const error = new Error(`Sync failed (${response.status})`);
    error.status = response.status;
    error.serverVersion = await response.json().catch(() => null);
    throw error;
  }
  return response.json();
}

export async function syncQueuedMutations(queue) {
  const results = [];
  for (const mutation of queue) {
    try {
      results.push({ mutation, result: await saveMutation(mutation) });
    } catch (error) {
      results.push({ mutation, error });
      if (error.status === 500 || error.status === 409) break;
    }
  }
  return results;
}
