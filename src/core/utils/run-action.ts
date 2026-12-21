type RunnableAction = { id: string; onPress: () => void | Promise<void> };

/** Handle both synchronous failures and rejected action promises. */
export async function runActionSafely<Action extends RunnableAction>(
  action: Action,
  onError?: (error: unknown, action: Action) => void | Promise<void>,
): Promise<void> {
  try {
    await action.onPress();
  } catch (error) {
    if (!onError) {
      console.error(`Sunxu action "${action.id}" failed`, error);
      return;
    }
    try {
      await onError(error, action);
    } catch (reportError) {
      console.error(`Sunxu action error handler failed for "${action.id}"`, reportError);
    }
  }
}
