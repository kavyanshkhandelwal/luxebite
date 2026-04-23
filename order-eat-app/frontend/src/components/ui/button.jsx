import * as React from "react"
import { Slot } from "@radix-ui/react-slot"

const Button = React.forwardRef(({ 
  className = "", 
  variant = "primary", 
  size = "default", 
  asChild = false, 
  children, 
  ...props 
}, ref) => {
  const Comp = asChild ? Slot : "button"
  
  const getVariantClass = (variant) => {
    switch (variant) {
      case "outline":
        return "btn-outline"
      case "secondary":
        return "btn-secondary"
      case "destructive":
        return "btn-destructive"
      case "ghost":
        return "btn-ghost"
      case "link":
        return "btn-link"
      default:
        return "btn-primary"
    }
  }
  
  const getSizeClass = (size) => {
    switch (size) {
      case "sm":
        return "btn-sm"
      case "lg":
        return "btn-lg"
      case "icon":
        return "btn-icon"
      default:
        return ""
    }
  }
  
  const classes = [
    "btn",
    getVariantClass(variant),
    getSizeClass(size),
    className
  ].filter(Boolean).join(" ")
  
  return (
    <Comp
      className={classes}
      ref={ref}
      {...props}
    >
      {children}
    </Comp>
  )
})

Button.displayName = "Button"

export { Button }
