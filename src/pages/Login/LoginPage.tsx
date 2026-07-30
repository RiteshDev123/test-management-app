import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { Alert, Button, Input } from '@/components/ui'
import { Logo } from '@/components/layout'
import { useAuth } from '@/context/AuthContext'
import { loginSchema, type LoginFormValues } from '@/utils/validators'
import { ROUTES } from '@/utils/constants'
import { getErrorMessage } from '@/utils/helpers'
import loginIllustration from '@/assets/TEST TUBE MAN.png'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { userId: '', password: '' },
  })

  const onSubmit = async (values: LoginFormValues) => {
    setError('')
    try {
      await login(values)
      navigate(ROUTES.DASHBOARD, { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid credentials. Please try again.'))
    }
  }

  return (
    <div className="login-page">
      <section className="login-page__art" aria-hidden>
        <img
          src={loginIllustration}
          alt=""
          className="login-page__illustration"
        />
      </section>

      <section className="login-page__panel">
        <div className="login-card">
          <Logo />
          <h1>Login</h1>
          <p className="login-card__subtitle">Use your company provided Login credentials</p>

          {error ? <Alert type="error">{error}</Alert> : null}

          <form onSubmit={handleSubmit(onSubmit)} className="login-card__form" noValidate>
            <Input
              label="User ID"
              placeholder="Enter User ID"
              autoComplete="username"
              error={errors.userId?.message}
              {...register('userId')}
            />
            <Input
              label="Password"
              type="password"
              placeholder="Enter Password"
              autoComplete="current-password"
              error={errors.password?.message}
              {...register('password')}
            />
            <button type="button" className="link-btn">
              Forgot password?
            </button>
            <Button type="submit" fullWidth loading={isSubmitting}>
              Login
            </Button>
          </form>
        </div>
      </section>
    </div>
  )
}
