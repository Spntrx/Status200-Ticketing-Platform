import 'dotenv/config';
import mongoose from 'mongoose';

import User from '../models/User.js';
import Ticket from '../models/Ticket.js';

import {
  accounts,
  tickets
} from './seed/fixtures.js';

const uri =
  process.env.MONGO_URI ||
  process.env.MONGODB_URI;

const password = process.env.SEED_PASSWORD;

const destroy = process.argv.includes('-d');

// Import sample data
async function importData() {
  if (!password || password.length < 12) {
    throw new Error(
      'Set SEED_PASSWORD to at least 12 characters'
    );
  }

  const users = new Map();

  // Create users
  for (const account of accounts) {
    let user = await User.findOne({
      email: account.email
    });

    if (!user) {
      user = await User.create({
        ...account,
        password
      });
    }

    if (
      user.role !== account.role ||
      user.name !== account.name
    ) {
      throw new Error(
        `Seed account conflict: ${account.email}`
      );
    }

    users.set(account.email, user);
  }

  let created = 0;

  // Create tickets and comments
  for (const fixture of tickets) {
    const {
      ownerEmail,
      comments,
      ...fields
    } = fixture;

    const createdBy = users.get(ownerEmail)._id;

    // Prevent duplicate tickets
    if (
      await Ticket.exists({
        title: fields.title,
        createdBy
      })
    ) {
      continue;
    }

    await Ticket.create({
      ...fields,
      createdBy,

      comments: comments.map(
        ({ email, message }, index) => ({
          author: users.get(email)._id,

          authorName: users.get(email).name,

          message,

          createdAt: new Date(
            Date.now() - (1 - index) * 60000
          )
        })
      )
    });

    created++;
  }

  console.log(
    `Seed complete: ${users.size} demo accounts available; ` +
    `${created} new tickets, ` +
    `${created * 2} new comments.`
  );
}

// Remove matching demo tickets only
async function destroyData() {
  let deleted = 0;

  for (const fixture of tickets) {
    const account = accounts.find(
      a => a.email === fixture.ownerEmail
    );

    const owner = await User.findOne(account);

    if (!owner) continue;

    const result = await Ticket.deleteMany({
      title: fixture.title,
      createdBy: owner._id
    });

    deleted += result.deletedCount;
  }

  console.log(
    `Removed ${deleted} demo tickets and their embedded comments. ` +
    'Demo accounts retained.'
  );
}

// Execute seed script
async function run() {
  try {
    if (!uri) {
      throw new Error(
        'MONGO_URI is not configured'
      );
    }

    if (
      process.env.ALLOW_SEED !== 'true' ||
      process.env.NODE_ENV === 'production'
    ) {
      throw new Error(
        'Seeding requires ALLOW_SEED=true in a non-production environment'
      );
    }

    await mongoose.connect(uri);

    if (destroy) {
      await destroyData();
    } else {
      await importData();
    }

  } catch (error) {
    console.error(
      'Seeding failed:',
      error.message
    );

    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
}

run();