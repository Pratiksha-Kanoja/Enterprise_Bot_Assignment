import bcrypt from 'bcryptjs'
import { TEAMS } from './data/teams.js'
import { initialMatch } from './lib/matchState.js'
import { Match, Notification, Subscription, Team, User } from './models.js'

const minutesAgo = (minutes) => new Date(Date.now() - minutes * 60 * 1000)

export async function seed() {
  if ((await Team.countDocuments()) === 0) {
    await Team.insertMany(TEAMS)
    console.log('Seeded 10 IPL teams')
  }

  if ((await Match.countDocuments({ key: 'live' })) === 0) {
    await Match.create(initialMatch())
    console.log('Seeded the live RCB vs CSK scorecard')
  }

  const adminKey = 'admin'
  const existingAdmin = await User.findOne({ usernameKey: adminKey })
  if (!existingAdmin) {
    await User.create({
      username: 'admin',
      usernameKey: adminKey,
      passwordHash: await bcrypt.hash('admin123', 10),
      role: 'admin',
    })
    console.log('Seeded admin user')
  } else if (existingAdmin.role !== 'admin') {
    existingAdmin.role = 'admin'
    await existingAdmin.save()
    console.log('Promoted existing admin user to the admin role')
  }

  if (await User.findOne({ usernameKey: 'rahul' })) return

  const rahul = await User.create({
    username: 'Rahul',
    usernameKey: 'rahul',
    passwordHash: await bcrypt.hash('rahul123', 10),
    role: 'user',
  })

  const teams = await Team.find({ short: { $in: ['RCB', 'SRH', 'CSK', 'MI', 'KKR', 'GT'] } })
  const byShort = Object.fromEntries(teams.map((team) => [team.short, team]))

  await Subscription.create([
    { user: rahul._id, team: byShort.RCB._id, watchAll: true, fields: [] },
    { user: rahul._id, team: byShort.SRH._id, watchAll: true, fields: [] },
  ])

  await Notification.collection.insertMany([
    {
      user: rahul._id,
      team: byShort.CSK._id,
      teamShort: 'CSK',
      teamName: 'Chennai Super Kings',
      title: 'Captain updated',
      changes: [{ field: 'captain', label: 'Captain', value: 'MS Dhoni' }],
      read: false,
      createdAt: minutesAgo(2),
    },
    {
      user: rahul._id,
      team: byShort.SRH._id,
      teamShort: 'SRH',
      teamName: 'Sunrisers Hyderabad',
      title: '3 fields updated',
      changes: [
        { field: 'wins', label: 'Wins', value: 10 },
        { field: 'losses', label: 'Losses', value: 5 },
        { field: 'points', label: 'Points', value: 20 },
      ],
      read: false,
      createdAt: minutesAgo(6),
    },
    {
      user: rahul._id,
      team: byShort.MI._id,
      teamShort: 'MI',
      teamName: 'Mumbai Indians',
      title: 'Head coach updated',
      changes: [{ field: 'headCoach', label: 'Head coach', value: 'Shane Bond' }],
      read: true,
      createdAt: minutesAgo(21),
    },
    {
      user: rahul._id,
      team: byShort.MI._id,
      teamShort: 'MI',
      teamName: 'Mumbai Indians',
      title: 'Home ground updated',
      changes: [{ field: 'homeGround', label: 'Home ground', value: 'DY Patil Stadium' }],
      read: true,
      createdAt: minutesAgo(48),
    },
    {
      user: rahul._id,
      team: byShort.KKR._id,
      teamShort: 'KKR',
      teamName: 'Kolkata Knight Riders',
      title: 'Titles updated',
      changes: [{ field: 'titles', label: 'Titles', value: 4 }],
      read: true,
      createdAt: minutesAgo(60 * 4),
    },
    {
      user: rahul._id,
      team: byShort.GT._id,
      teamShort: 'GT',
      teamName: 'Gujarat Titans',
      title: '2 fields updated',
      changes: [
        { field: 'captain', label: 'Captain', value: 'Shubman Gill' },
        { field: 'headCoach', label: 'Head coach', value: 'Ashish Nehra' },
      ],
      read: true,
      createdAt: minutesAgo(60 * 5),
      updatedAt: minutesAgo(60 * 5),
    },
  ].map((item) => ({ ...item, updatedAt: item.updatedAt || item.createdAt })))

  console.log('Seeded demo user Rahul')
}
