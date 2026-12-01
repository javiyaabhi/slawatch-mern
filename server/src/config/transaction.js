import mongoose from 'mongoose';

/**
 * Runs an operation inside a MongoDB multi-document transaction when supported
 * (Atlas / replica set), gracefully falling back to direct execution on
 * standalone local MongoDB instances.
 */
export async function executeTransaction(action) {
  const session = await mongoose.startSession();
  try {
    let result;
    try {
      await session.withTransaction(async () => {
        result = await action(session);
      });
      return result;
    } catch (err) {
      if (err.message && err.message.includes('Transaction numbers are only allowed on a replica set member or mongos')) {
        return await action(null);
      }
      throw err;
    }
  } finally {
    await session.endSession();
  }
}
