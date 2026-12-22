// Adapted from the shadcn login-01 block & OMS v2 LoginForm.
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2, Shield, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TextField } from "@/components/FormFields";
import { PasswordField } from "@/components/PasswordField";
import { FormError } from "@/components/States";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useLogin, useSignup } from "@/app/query/useGatekeeper";
import { loginSchema, signupSchema } from "@/utils/schemas/auth";
import { getErrorMessage } from "@/utils/errors";

export function LoginPage() {
  const [mode, setMode] = useState("login");
  const [signupMessage, setSignupMessage] = useState("");
  const [capsLock, setCapsLock] = useState(false);
  const [nextPath] = useState(() => {
    const n = new URLSearchParams(window.location.search).get("next");
    return n && n.startsWith("/") && !n.startsWith("//") && n !== "/portal" ? n : null;
  });
  const loginMutation = useLogin();
  const signupMutation = useSignup();
  const isSignup = mode === "signup";

  const form = useForm({
    resolver: zodResolver(isSignup ? signupSchema : loginSchema),
    mode: "onTouched",
    defaultValues: { username: "", password: "" },
  });
  const { isSubmitting, errors } = form.formState;

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setSignupMessage("");
    form.clearErrors();
  };

  const onSubmit = async (values) => {
    setSignupMessage("");
    const next = new URLSearchParams(window.location.search).get("next");
    try {
      if (isSignup) {
        const data = await signupMutation.mutateAsync({
          username: values.username,
          password: values.password,
        });
        setSignupMessage(data?.message || "Account requested. Ask an administrator to approve your account.");
        form.reset();
        return;
      }
      const data = await loginMutation.mutateAsync({
        username: values.username,
        password: values.password,
        next,
      });
      window.location.assign(data?.redirect || "/portal");
    } catch (err) {
      form.setError("root", {
        message: getErrorMessage(err, isSignup ? "Unable to create account." : "Invalid username or password."),
      });
      if (!isSignup) {
        form.setValue("password", "");
        form.setFocus("password");
      }
    }
  };

  return (
    <div className="relative flex min-h-svh w-full items-center justify-center bg-background p-6 md:p-10">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm duration-300 animate-in fade-in slide-in-from-bottom-2">
        <Card className="shadow-lg">
          <CardHeader className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                <Shield className="size-3.5 text-foreground" />
                Gatekeeper
              </div>
              <Tabs value={mode} onValueChange={handleModeChange}>
                <TabsList className="h-8">
                  <TabsTrigger value="login" className="px-2.5 text-xs">Sign in</TabsTrigger>
                  <TabsTrigger value="signup" className="px-2.5 text-xs">Sign up</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <div className="space-y-1">
              <CardTitle>{isSignup ? "Request an account" : "Sign in to your account"}</CardTitle>
              <CardDescription>
                {isSignup
                  ? "Create credentials to request access. An administrator must approve new accounts."
                  : "Enter your username and password to access your workspace."}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form
              noValidate
              onSubmit={form.handleSubmit(onSubmit)}
              onKeyDown={(e) => e.getModifierState && setCapsLock(e.getModifierState("CapsLock"))}
              onKeyUp={(e) => e.getModifierState && setCapsLock(e.getModifierState("CapsLock"))}
            >
              <FieldGroup>
                <FormError message={errors.root?.message} />
                {signupMessage && (
                  <Alert className="border-success/40 bg-success/10 text-success">
                    <CheckCircle2 className="size-4" />
                    <AlertTitle>Request submitted</AlertTitle>
                    <AlertDescription className="text-success/90">{signupMessage}</AlertDescription>
                  </Alert>
                )}
                <TextField
                  control={form.control}
                  name="username"
                  label="Username"
                  autoComplete="username"
                  autoFocus
                  placeholder="e.g. alex.patel"
                />
                <PasswordField
                  control={form.control}
                  name="password"
                  label="Password"
                  autoComplete={isSignup ? "new-password" : "current-password"}
                />
                {capsLock && (
                  <p className="-mt-3 flex items-center gap-1.5 text-xs text-warning duration-200 animate-in fade-in" role="status">
                    <TriangleAlert className="size-3.5" />
                    Caps Lock is on
                  </p>
                )}
                <Field>
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting && <Spinner />}
                    {isSignup ? "Request account" : "Sign in"}
                  </Button>
                  {!isSignup && nextPath && (
                    <p className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                      Continue to
                      <ArrowRight className="size-3" />
                      <code className="font-mono text-foreground">{nextPath}</code>
                    </p>
                  )}
                </Field>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default LoginPage;
