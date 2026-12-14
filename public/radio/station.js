import {attachCalendar} from '/calendar-return.js'
import {tracks, duration} from './schedule.js'
import {animate} from './cabin.js?v=2'

attachCalendar(document.querySelector('.calendar-return'))
const audio = document.querySelector('audio')
const button = document.querySelector('#tune')
const song = document.querySelector('#song')
const volume = document.querySelector('input')
const level = document.querySelector('#level')
const sample = new URLSearchParams(location.search).get('sample')
const demo = sample === 'mittens' || sample === 'firelight'
let subscribed = false
let current = ''
let attempt = 0

audio.volume = .7
volume.oninput = () => { audio.volume = Number(volume.value) / 100 }
const supportsVolume = Math.abs(audio.volume - .7) < .01
audio.loop = true

function state(playing, caption) {
  button.classList.toggle('on', playing)
  button.querySelector('strong').textContent = playing ? 'Pause' : 'Tune in'
  song.textContent = caption
  level.hidden = !supportsVolume || !playing
}

function showTrack() {
  if (!subscribed || audio.paused || audio.seeking) return
  let name = sample === 'mittens' ? 'Red Mittens' : 'Firelight on Main Street'
  if (!demo) {
    for (const [start, title] of tracks) {
      if (start > audio.currentTime) break
      name = title
    }
  }
  if (name === current) return
  current = name
  state(true, name)
  if ('mediaSession' in navigator && 'MediaMetadata' in window) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: name, artist: 'North Pole Radio', album: 'Ian McDonald AI',
      artwork: [{src:'/radio/cabin.webp',sizes:'1254x1254',type:'image/webp'}]
    })
  }
}

function stop(message = '') {
  subscribed = false
  current = ''
  attempt++
  audio.pause()
  state(false, message)
}

function failed() {
  if (subscribed) stop('The station couldn’t connect. Tap Tune in to retry.')
}

function tune() {
  if (subscribed) return
  const id = ++attempt
  subscribed = true
  state(true, 'Tuning in…')
  // The whole program is one continuous, range-seekable recording.
  if (!audio.src || audio.error) {
    audio.src = demo ? '/radio/' + sample + '.mp3' : '/radio/north-pole.m4a'
  }
  audio.currentTime = demo ? 0 : (Date.now() / 1000) % duration
  audio.play().catch(() => { if (id === attempt) failed() })
}

button.onclick = () => subscribed ? stop() : tune()
audio.onplaying = showTrack
audio.ontimeupdate = showTrack
audio.onseeked = showTrack
audio.onerror = failed
audio.onpause = () => { if (subscribed && audio.paused) stop() }
audio.onplay = () => { subscribed = true }
if ('mediaSession' in navigator) {
  navigator.mediaSession.setActionHandler('play', tune)
  navigator.mediaSession.setActionHandler('pause', () => stop())
}
animate(document.querySelector('canvas'), audio)
