import path from 'path'
import { mkdirSync } from 'fs'
import { fileURLToPath } from 'url'
import mongoose from 'mongoose'
import { MongoMemoryReplSet } from 'mongodb-memory-server'
import { config } from './config.js'

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.mongo')

let replSet

export async function connectDb() {
  mongoose.set('strictQuery', true)
  let uri = config.mongoUri

  if (!uri) {
    mkdirSync(dataDir, { recursive: true })
    replSet = await MongoMemoryReplSet.create({
      replSet: { count: 1, dbName: 'ipl_live', storageEngine: 'wiredTiger' },
      instanceOpts: [{ port: 27018, dbPath: dataDir, storageEngine: 'wiredTiger' }],
    })
    uri = replSet.getUri('ipl_live')
    console.log('Local MongoDB started (data is kept in server/.mongo)')
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 })
  console.log('MongoDB connected')
}

export async function stopDb() {
  await mongoose.disconnect().catch(() => {})
  if (replSet) await replSet.stop()
}
