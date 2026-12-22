// motion fetches its layout and drag code the first time a component needs it, so without this a
// test would run with or without them depending on which tests ran before it in the file. The tool
// waits for them before it renders (`VisionContainer`), and the tests start from the same place.
import {preloadFeatures} from 'motion/react'

await preloadFeatures()
