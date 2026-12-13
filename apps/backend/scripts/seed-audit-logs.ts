import dotenv from 'dotenv';
import mongoose, { Types } from 'mongoose';
import path from 'node:path';

dotenv.config({
  path: path.resolve(process.cwd(), '../../.env'),
});

const MONGODB_URI = process.env.MONGODB_URI;

const SEED_TAG = 'AUDIT_PAGINATION_TEST';

const TOTAL_LOGS = 55;

const actions = [
  'USER_ROLE_UPDATED',
  'INCIDENT_CREATED',
  'INCIDENT_UPDATED',
  'ASSET_CREATED',
  'ASSET_UPDATED',
];

const resourceTypes = [
  'USER',
  'INCIDENT',
  'ASSET',
];

async function seedAuditLogs() {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI not configured');
  }

  if (
    process.env.NODE_ENV === 'production' ||
    !/localhost|127\.0\.0\.1|mongodb/.test(MONGODB_URI)
  ) {
    throw new Error(
      'Seed blocked: use a local development MongoDB instance.',
    );
  }

  try {
    await mongoose.connect(MONGODB_URI);

    console.log('Connected to MongoDB.');

    const auditCollection = mongoose.connection.collection('auditlogs');

    // Remove somente os registros criados por este seed.
    await auditCollection.deleteMany({
      seedTag: SEED_TAG,
    });

    const logs = Array.from({ length: TOTAL_LOGS }, (_, index) => {
      const action = actions[index % actions.length];
      const resourceType = resourceTypes[index % resourceTypes.length];

      const createdAt = new Date(
        Date.now() - index * 60 * 60 * 1000,
      );

      return {
        actorId: new Types.ObjectId(),
        action,
        resourceType,
        resourceId: new Types.ObjectId(),
        before: {
          status: 'PENDING',
        },
        after: {
          status: 'COMPLETED',
        },
        ipAddress: '127.0.0.1',
        userAgent: 'CyberOps Hub Seed Script',
        seedTag: SEED_TAG,
        createdAt,
      };
    });

    await auditCollection.insertMany(logs);

    console.log(`${TOTAL_LOGS} audit logs inserted successfully.`);
  } catch (error) {
    console.error('Error generating audit logs:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB connection closed.');
  }
}

void seedAuditLogs();