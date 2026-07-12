export function mergeById<T extends { _id: string; createdAt: string }>(
  current: T[],
  incoming: T[],
): T[] {
  const messagesById = new Map<string, T>();
  for (const message of current) messagesById.set(message._id, message);
  for (const message of incoming) messagesById.set(message._id, message);
  return [...messagesById.values()].sort((a, b) => {
    const byCreatedAt = a.createdAt.localeCompare(b.createdAt);
    return byCreatedAt !== 0 ? byCreatedAt : a._id.localeCompare(b._id);
  });
}
