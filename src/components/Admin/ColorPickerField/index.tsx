'use client'

import { FieldLabel, useField } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'
import React from 'react'

const sixDigitHexPattern = /^#[0-9a-fA-F]{6}$/

/**
 * Admin field for the Site Settings colour overrides: a native colour picker
 * paired with a hex text input. An empty value falls back to the palette.
 */
export const ColorPickerField: TextFieldClientComponent = ({ field, path, readOnly }) => {
  const { disabled, errorMessage, setValue, showError, value } = useField<string>({ path })

  const stringValue = typeof value === 'string' ? value : ''
  const swatch = sixDigitHexPattern.test(stringValue) ? stringValue : '#FFFFFF'
  const isDisabled = Boolean(readOnly || disabled)
  const description =
    typeof field.admin?.description === 'string' ? field.admin.description : undefined
  const label = typeof field.label === 'string' ? field.label : field.name

  return (
    <div className="field-type color-picker-field" style={{ marginBottom: '1.25rem' }}>
      <FieldLabel label={field.label} path={path} required={field.required} />
      <div
        style={{
          alignItems: 'center',
          display: 'flex',
          gap: '0.75rem',
          marginTop: '0.35rem',
        }}
      >
        <input
          aria-label={`${label} colour picker`}
          disabled={isDisabled}
          onChange={(event) => setValue(event.target.value.toUpperCase())}
          style={{
            background: swatch,
            border: '1px solid var(--theme-elevation-150)',
            borderRadius: '4px',
            cursor: isDisabled ? 'not-allowed' : 'pointer',
            height: '40px',
            padding: 0,
            width: '48px',
          }}
          type="color"
          value={swatch}
        />
        <input
          aria-label={`${label} hex value`}
          autoComplete="off"
          disabled={isDisabled}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Leave empty to use palette"
          spellCheck={false}
          style={{
            background: 'var(--theme-input-bg)',
            border: '1px solid var(--theme-elevation-150)',
            borderRadius: '4px',
            color: 'var(--theme-text)',
            flex: 1,
            fontFamily: 'monospace',
            height: '40px',
            padding: '0 0.75rem',
          }}
          type="text"
          value={stringValue}
        />
      </div>
      {description && (
        <div
          style={{
            color: 'var(--theme-elevation-500)',
            fontSize: '0.8rem',
            marginTop: '0.35rem',
          }}
        >
          {description}
        </div>
      )}
      {showError && errorMessage && (
        <div
          style={{
            color: 'var(--theme-error-500)',
            fontSize: '0.8rem',
            marginTop: '0.35rem',
          }}
        >
          {errorMessage}
        </div>
      )}
    </div>
  )
}
