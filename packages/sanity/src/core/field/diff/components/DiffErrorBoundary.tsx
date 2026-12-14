import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {Component, type ReactNode} from 'react'

import {StudioCard} from '../../../astryx'
import {isDev} from '../../../environment'
import {type TFunction} from '../../../i18n/types'

/** @internal */
export interface DiffErrorBoundaryProps {
  children: ReactNode
  t: TFunction
}

/** @internal */
export interface DiffErrorBoundaryState {
  error?: Error
}

/** @internal */
export class DiffErrorBoundary extends Component<DiffErrorBoundaryProps, DiffErrorBoundaryState> {
  static getDerivedStateFromError(error: Error) {
    return {error}
  }

  state: DiffErrorBoundaryState = {}

  componentDidCatch(error: Error) {
    console.error('Error rendering diff component: ')
    console.error(error)
  }

  render() {
    const {t} = this.props
    const {error} = this.state

    if (!error) {
      return this.props.children
    }

    return (
      <StudioCard padding={3} radius={2} tone="critical">
        <HStack gap={3}>
          <Icon color="inherit" icon={ErrorOutlineIcon} size="md" />

          <VStack gap={2}>
            <Text as="h3" color="inherit" hasCapsize type="label">
              {t('changes.error-boundary.title')}
            </Text>

            {isDev && (
              <Text as="p" color="inherit" hasCapsize type="supporting">
                {t('changes.error-boundary.developer-info')}
              </Text>
            )}
          </VStack>
        </HStack>
      </StudioCard>
    )
  }
}
