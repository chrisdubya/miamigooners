import {Button, Container, Typography} from '@mui/material'
import {Supporter} from '../src/SectionBanner'

export default function NotFound() {
  return (
    <Container maxWidth="sm" sx={{textAlign: 'center', pt: 'calc(var(--header-height) + 72px)', pb: 10}}>
      <Supporter row={0} />
      <Typography variant="h1" color="secondary">
        404
      </Typography>
      <Typography variant="h3" component="p" gutterBottom>
        Page not found
      </Typography>
      <Typography color="text.secondary" sx={{mb: 4}}>
        The page you are looking for does not exist or has been moved.
      </Typography>
      <Button href="/" variant="contained" size="large">
        Go home
      </Button>
    </Container>
  )
}
