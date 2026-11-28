import dotenv from 'dotenv'

dotenv.config()

export const config = {
  port: Number(process.env.PORT || 4000),
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || 'dev-ipl-live-secret-change-me',
  simulatorIntervalMs: Number(process.env.SIMULATOR_INTERVAL_MS || 4000),
}
