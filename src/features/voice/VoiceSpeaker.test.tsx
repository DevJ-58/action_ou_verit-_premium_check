import { fireEvent, render } from '@testing-library/react'
import { VoiceSpeaker } from './VoiceSpeaker'

test('if the phone blocks the sound, it plays again at the next touch', async () => {
  const play = vi
    .spyOn(HTMLMediaElement.prototype, 'play')
    .mockRejectedValueOnce(new DOMException('blocked', 'NotAllowedError'))
    .mockResolvedValue(undefined)
  render(<VoiceSpeaker stream={{} as MediaStream} />)
  await Promise.resolve()
  await Promise.resolve()
  fireEvent.pointerDown(document.body)
  expect(play).toHaveBeenCalledTimes(2)
  play.mockRestore()
})
