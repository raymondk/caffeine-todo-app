import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: any) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="container flex min-h-[calc(100vh-8rem)] items-center justify-center py-12">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-8">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70">
            <svg
              className="h-12 w-12 text-primary-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
              />
            </svg>
          </div>
          <h1 className="mb-4 text-4xl font-bold tracking-tight">Welcome to TaskFlow</h1>
          <p className="text-lg text-muted-foreground">
            Your personal task management solution on the Internet Computer
          </p>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
            <CardDescription>Sign in with Internet Identity to manage your tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={handleLogin}
              disabled={isLoggingIn}
              size="lg"
              className="w-full"
            >
              {isLoggingIn ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  Signing in...
                </>
              ) : (
                'Sign in with Internet Identity'
              )}
            </Button>
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col items-center gap-2 rounded-lg border border-border/50 bg-card p-4">
            <CheckCircle2 className="h-8 w-8 text-primary" />
            <h3 className="font-semibold">Secure</h3>
            <p className="text-sm text-muted-foreground">Blockchain-based authentication</p>
          </div>
          <div className="flex flex-col items-center gap-2 rounded-lg border border-border/50 bg-card p-4">
            <CheckCircle2 className="h-8 w-8 text-primary" />
            <h3 className="font-semibold">Private</h3>
            <p className="text-sm text-muted-foreground">Your data belongs to you</p>
          </div>
          <div className="flex flex-col items-center gap-2 rounded-lg border border-border/50 bg-card p-4">
            <CheckCircle2 className="h-8 w-8 text-primary" />
            <h3 className="font-semibold">Simple</h3>
            <p className="text-sm text-muted-foreground">Easy to use interface</p>
          </div>
        </div>
      </div>
    </div>
  );
}
