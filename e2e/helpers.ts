export const flushPromises = async () => {
  await Promise.resolve();
  await Promise.resolve();
};
