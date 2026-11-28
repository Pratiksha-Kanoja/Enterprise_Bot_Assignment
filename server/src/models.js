import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true },
    usernameKey: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true },
)

export const User = mongoose.model('User', userSchema)

const teamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    short: { type: String, required: true, unique: true },
    city: { type: String, required: true },
    captain: { type: String, required: true },
    headCoach: { type: String, required: true },
    homeGround: { type: String, required: true },
    titles: { type: Number, required: true },
    wins: { type: Number, required: true },
    losses: { type: Number, required: true },
    points: { type: Number, required: true },
  },
  { timestamps: true },
)

export const Team = mongoose.model('Team', teamSchema)

const subscriptionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    watchAll: { type: Boolean, default: true },
    fields: { type: [String], default: [] },
  },
  { timestamps: true },
)

subscriptionSchema.index({ user: 1, team: 1 }, { unique: true })

export const Subscription = mongoose.model('Subscription', subscriptionSchema)

const changeSchema = new mongoose.Schema(
  {
    field: String,
    label: String,
    value: mongoose.Schema.Types.Mixed,
  },
  { _id: false },
)

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    teamShort: String,
    teamName: String,
    title: String,
    changes: [changeSchema],
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
)

notificationSchema.index({ user: 1, createdAt: -1 })

export const Notification = mongoose.model('Notification', notificationSchema)

const batterSchema = new mongoose.Schema(
  {
    name: String,
    runs: Number,
    balls: Number,
    onStrike: Boolean,
  },
  { _id: false },
)

const matchSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'live' },
    status: { type: String, default: 'live' },
    battingShort: String,
    bowlingShort: String,
    battingName: String,
    bowlingName: String,
    runs: Number,
    wickets: Number,
    overs: String,
    totalOvers: Number,
    innings: Number,
    scriptIndex: Number,
    batters: [batterSchema],
    batterQueue: [String],
    bowler: {
      name: String,
      overs: String,
      runs: Number,
      wickets: Number,
    },
    thisOver: [String],
  },
  { timestamps: true },
)

export const Match = mongoose.model('Match', matchSchema)
