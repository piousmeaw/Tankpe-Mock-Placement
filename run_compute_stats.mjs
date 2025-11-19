import fs from 'fs'
import path from 'path'

const computePath = '/home/mrwundengba/Tankpe/frontend/src/utils/computeStats.js'
const computeMod = await import('file://' + computePath)
const computeStats = computeMod.computeStats || computeMod.default

const studentsRaw = JSON.parse(fs.readFileSync('/tmp/students.json', 'utf8'))
const entriesRaw = JSON.parse(fs.readFileSync('/tmp/test-entries.json', 'utf8'))

const students = (studentsRaw || []).map(s => ({ ...s, studentId: s.id }))
const entries = (entriesRaw || []).map(e => ({ ...e, studentId: e.student_id }))

const stats = computeStats(students, entries)
console.log(JSON.stringify(stats, null, 2))
