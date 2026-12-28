"use client"

import * as React from "react"
import {
  createFormHook,
  createFormHookContexts,
} from "@tanstack/react-form"

import { MinimalMarkdownEditor } from "@/components/minimal-markdown"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

export const { fieldContext, formContext, useFieldContext, useFormContext } =
  createFormHookContexts()

interface BaseFieldProps {
  label?: string
  description?: string
  className?: string
  required?: boolean
}

function TextField({
  label,
  description,
  className,
  required,
  ...props
}: BaseFieldProps & Omit<React.ComponentProps<typeof Input>, "value" | "onChange" | "onBlur">) {
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
  const id = props.id ?? field.name

  return (
    <Field data-invalid={isInvalid || undefined} className={className}>
      {label && (
        <FieldLabel htmlFor={id}>
          {label}
          {required && <span className="text-destructive">*</span>}
        </FieldLabel>
      )}
      <Input
        {...props}
        id={id}
        name={field.name}
        value={field.state.value ?? ""}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        aria-invalid={isInvalid || undefined}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}

function TextareaField({
  label,
  description,
  className,
  required,
  ...props
}: BaseFieldProps & Omit<React.ComponentProps<typeof Textarea>, "value" | "onChange" | "onBlur">) {
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
  const id = props.id ?? field.name

  return (
    <Field data-invalid={isInvalid || undefined} className={className}>
      {label && (
        <FieldLabel htmlFor={id}>
          {label}
          {required && <span className="text-destructive">*</span>}
        </FieldLabel>
      )}
      <Textarea
        {...props}
        id={id}
        name={field.name}
        value={field.state.value ?? ""}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        aria-invalid={isInvalid || undefined}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}

function InputGroupField({
  label,
  description,
  className,
  required,
  startAddon,
  endAddon,
  ...props
}: BaseFieldProps & {
  startAddon?: React.ReactNode
  endAddon?: React.ReactNode
} & Omit<React.ComponentProps<typeof InputGroupInput>, "value" | "onChange" | "onBlur">) {
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
  const id = props.id ?? field.name

  return (
    <Field data-invalid={isInvalid || undefined} className={className}>
      {label && (
        <FieldLabel htmlFor={id}>
          {label}
          {required && <span className="text-destructive">*</span>}
        </FieldLabel>
      )}
      <InputGroup>
        {startAddon && (
          <InputGroupAddon align="inline-start">{startAddon}</InputGroupAddon>
        )}
        <InputGroupInput
          {...props}
          id={id}
          name={field.name}
          value={field.state.value ?? ""}
          onBlur={field.handleBlur}
          onChange={(e) => field.handleChange(e.target.value)}
          aria-invalid={isInvalid || undefined}
        />
        {endAddon && (
          <InputGroupAddon align="inline-end">{endAddon}</InputGroupAddon>
        )}
      </InputGroup>
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}

function CheckboxField({
  label,
  description,
  className,
  id,
}: BaseFieldProps & { id?: string }) {
  const field = useFieldContext<boolean>()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
  const resolvedId = id ?? field.name

  return (
    <Field
      orientation="horizontal"
      data-invalid={isInvalid || undefined}
      className={cn("gap-2", className)}
    >
      <input
        id={resolvedId}
        name={field.name}
        type="checkbox"
        checked={Boolean(field.state.value)}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.checked)}
        className="h-4 w-4 shrink-0 cursor-pointer accent-[var(--tg-accent)]"
      />
      <div className="flex flex-col gap-0.5">
        {label && (
          <FieldLabel
            htmlFor={resolvedId}
            className="cursor-pointer font-sans text-xs font-medium text-foreground"
          >
            {label}
          </FieldLabel>
        )}
        {description && <FieldDescription>{description}</FieldDescription>}
        {isInvalid && <FieldError errors={field.state.meta.errors} />}
      </div>
    </Field>
  )
}

function MinimalMarkdownField({
  label,
  description,
  className,
  required,
  placeholder,
  rows = 3,
  allowLists = true,
  inlinePreview = false,
}: BaseFieldProps & {
  placeholder?: string
  rows?: number
  allowLists?: boolean
  inlinePreview?: boolean
}) {
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
  const id = field.name

  return (
    <Field data-invalid={isInvalid || undefined} className={className}>
      {label && (
        <FieldLabel htmlFor={id}>
          {label}
          {required && <span className="text-destructive">*</span>}
        </FieldLabel>
      )}
      <MinimalMarkdownEditor
        id={id}
        rows={rows}
        allowLists={allowLists}
        inlinePreview={inlinePreview}
        value={field.state.value ?? ""}
        onChange={(next) => field.handleChange(next)}
        placeholder={placeholder}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}

function SubmitButton({
  children,
  loadingLabel,
  className,
  size = "sm",
  variant = "default",
  disabled: externalDisabled,
}: {
  children: React.ReactNode
  loadingLabel?: string
  className?: string
  size?: React.ComponentProps<typeof Button>["size"]
  variant?: React.ComponentProps<typeof Button>["variant"]
  disabled?: boolean
}) {
  const form = useFormContext()
  return (
    <form.Subscribe
      selector={(state) => ({
        isSubmitting: state.isSubmitting,
      })}
    >
      {({ isSubmitting }) => (
        <Button
          type="submit"
          size={size}
          variant={variant}
          disabled={Boolean(externalDisabled) || isSubmitting}
          className={cn("gap-1.5", className)}
        >
          {isSubmitting && <Spinner className="size-3.5" />}
          <span>{isSubmitting && loadingLabel ? loadingLabel : children}</span>
        </Button>
      )}
    </form.Subscribe>
  )
}

export const { useAppForm, withForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    TextField,
    TextareaField,
    InputGroupField,
    CheckboxField,
    MinimalMarkdownField,
  },
  formComponents: {
    SubmitButton,
  },
})
