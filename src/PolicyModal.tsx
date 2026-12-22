import {Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Button, Typography} from '@mui/material'
import {Close} from '@mui/icons-material'
import {ReactNode} from 'react'

interface PolicyModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}

export const PolicyModal = ({open, onClose, title, children}: PolicyModalProps) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      scroll="paper"
      aria-labelledby="policy-dialog-title"
    >
      <DialogTitle id="policy-dialog-title" sx={{paddingRight: 6}}>
        <Typography variant="h4" component="div">
          {title}
        </Typography>
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: 'text.secondary',
          }}
        >
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{overflowWrap: 'anywhere', '& a': {color: 'secondary.main'}}}>
        {children}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  )
}
