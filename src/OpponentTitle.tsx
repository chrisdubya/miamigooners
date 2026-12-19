import type {CSSProperties} from 'react'
import Color from 'color'
import {teamColors} from './constants/teamColors'
import {normalizeTeam} from './utils/normalizeTeam'
import styles from './OpponentTitle.module.css'

// Always keep the club's second color on the scarf, even when it can't carry text.
function scarfStyle(primary: string, secondary = '#fff'): CSSProperties {
  const background = Color(primary)
  const color = [secondary, '#fff'].find((ink) => background.contrast(Color(ink)) >= 4.5) ?? '#000'
  return {backgroundColor: primary, color, '--trim': secondary} as CSSProperties
}

const scarves = new Map(
  teamColors.map(({team, primary, secondary}) => [normalizeTeam(team), scarfStyle(primary, secondary)])
)

interface OpponentTitleProps {
  opponent: string
  label?: string
  fallbackColor?: string
}

export function OpponentTitle({opponent, label = opponent, fallbackColor}: OpponentTitleProps) {
  let style = scarves.get(normalizeTeam(opponent))
  if (!style && fallbackColor) {
    // An older photo manifest can supply a color for a club outside the fixture list.
    try {
      style = scarfStyle(fallbackColor)
    } catch {
      return <>{label}</>
    }
  }
  if (!style) return <>{label}</>
  return (
    <span className={styles.scarf} style={style}>
      {label}
    </span>
  )
}
