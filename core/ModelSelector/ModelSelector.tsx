import React from 'react'
import Select from '../Select'
import type { SelectProps, SelectRef } from '../Select'
import styles from './ModelSelector.module.css'

export interface ModelOption {
  value: string
  label: string
  // a short line under the name in the list, such as "Fast and cheap"
  description?: string
  // the models with the same provider are listed under it
  provider?: string
  disabled?: boolean
}

interface Props {
  models: ModelOption[]
  value?: string
  initialValue?: string
  onChange?: (value: string) => void
}

export type ModelSelectorProps = Props &
  Omit<SelectProps, keyof Props | 'multiple' | 'children'>

const ModelSelectorComponent = React.forwardRef<SelectRef, ModelSelectorProps>(
  (
    {
      models,
      onChange,
      placeholder = 'Choose a model',
      className = '',
      dropdownStyle,
      ...props
    },
    ref
  ) => {
    // the providers in the order they first appear
    const providers = models.reduce<string[]>(
      (list, model) =>
        model.provider && !list.includes(model.provider)
          ? [...list, model.provider]
          : list,
      []
    )
    const option = (model: ModelOption) => (
      <Select.Option
        key={model.value}
        value={model.value}
        disabled={model.disabled}
        h="auto"
        py={model.description ? 0.5 : 0.375}
      >
        <span className={styles.option}>
          <span>{model.label}</span>
          {model.description && (
            <span className={styles.description} data-description="">
              {model.description}
            </span>
          )}
        </span>
      </Select.Option>
    )

    return (
      <Select
        aria-label="Model"
        {...props}
        ref={ref}
        placeholder={placeholder}
        // the list is wider than the field, so the descriptions fit
        disableMatchWidth
        dropdownStyle={{ minWidth: '17em', maxWidth: '22em', ...dropdownStyle }}
        className={`${styles.selector} ${className}`.trim()}
        onChange={(value) => onChange?.(value as string)}
      >
        {models.filter((model) => !model.provider).map(option)}
        {providers.map((provider) => [
          <Select.Option key={`provider-${provider}`} label h="auto" py={0.5}>
            {provider}
          </Select.Option>,
          ...models.filter((model) => model.provider === provider).map(option)
        ])}
      </Select>
    )
  }
)

ModelSelectorComponent.displayName = 'BolioUIModelSelector'
export default ModelSelectorComponent
