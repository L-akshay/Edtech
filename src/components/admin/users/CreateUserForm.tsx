"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Copy, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createUser } from "@/app/(dashboard)/admin/users/actions";

const phoneRegex = /^(?:\+91\s?)?[0-9]{10}$/;

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(60, "Name too long"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional().refine((val) => !val || phoneRegex.test(val), "Invalid Indian phone number"),
  role: z.enum(["STUDENT", "TEACHER", "ADMIN", "SUPER_ADMIN"]),
  password: z.string().optional(),
  generatePassword: z.boolean(),
}).refine(
  (data) => {
    if (!data.generatePassword && (!data.password || data.password.trim().length < 8)) {
      return false;
    }
    return true;
  },
  {
    message: "Password must be at least 8 characters if not auto-generated",
    path: ["password"],
  }
);

interface CreateUserFormProps {
  currentUserRole: string;
}

export function CreateUserForm({ currentUserRole }: CreateUserFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      role: "STUDENT",
      password: "",
      generatePassword: true,
    },
  });

  const watchGenerate = form.watch("generatePassword");

  async function copyToClipboard(text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function onSubmit(values: z.infer<typeof schema>) {
    setIsLoading(true);
    setGeneratedPassword(null);
    setEmailSent(null);

    try {
      const result = await createUser({
        name: values.name,
        email: values.email,
        phone: values.phone,
        role: values.role,
        password: values.password,
        generatePassword: values.generatePassword,
      });

      if (result.error) {
        toast.error(result.error);
        return;
      }

      // If a password was generated, surface it in the UI so the admin
      // can share it manually when email delivery is not configured.
      if (result.generatedPassword) {
        setGeneratedPassword(result.generatedPassword);
        setEmailSent(result.emailSent ?? false);
        toast.success("User created successfully!");
        // Stay on the page so the admin can copy the password.
        return;
      }

      toast.success("User created successfully!");
      router.push("/admin/users");
      router.refresh();
    } catch {
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  // Show the generated-password panel after a successful auto-generate creation.
  if (generatedPassword) {
    return (
      <div className="space-y-6 bg-card p-6 rounded-lg border">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">User Created Successfully</h2>
          {emailSent ? (
            <p className="text-sm text-muted-foreground">
              The temporary password has been emailed to the user. You can also copy it below.
            </p>
          ) : (
            <p className="text-sm text-amber-600 font-medium">
              Email delivery is not configured. Please share this temporary password with the user securely.
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-md border bg-muted px-4 py-3">
          <code className="flex-1 text-sm font-mono select-all">{generatedPassword}</code>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => copyToClipboard(generatedPassword)}
            className="shrink-0"
          >
            {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
            <span className="sr-only">Copy password</span>
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          The user should change this password after their first login.
        </p>

        <div className="flex gap-3 border-t pt-4">
          <Button
            type="button"
            className="btn-dark"
            onClick={() => {
              setGeneratedPassword(null);
              setEmailSent(null);
              form.reset();
            }}
          >
            Create Another User
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              router.push("/admin/users");
              router.refresh();
            }}
          >
            Back to Users
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 bg-card p-6 rounded-lg border">
        <div className="grid gap-6 md:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                  <Input placeholder="John Doe" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input placeholder="you@example.com" type="email" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone Number (Optional)</FormLabel>
                <FormControl>
                  <Input placeholder="+91 9876543210" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Role</FormLabel>
                <Select disabled={isLoading} onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="STUDENT">Student</SelectItem>
                    <SelectItem value="TEACHER">Teacher</SelectItem>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                    {currentUserRole === "SUPER_ADMIN" && (
                      <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-4 border-t pt-4 mt-4">
          <FormField
            control={form.control}
            name="generatePassword"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">
                    Auto-generate Password
                  </FormLabel>
                  <FormDescription>
                    We will generate a secure temporary password and email it to the user.
                  </FormDescription>
                </div>
                <FormControl>
                  <input
                    type="checkbox"
                    checked={field.value}
                    onChange={field.onChange}
                    disabled={isLoading}
                    className="h-4 w-4"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          {!watchGenerate && (
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Manual Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="Enter secure password (min. 8 characters)" disabled={isLoading} {...field} />
                  </FormControl>
                  <FormDescription>
                    If you set this manually, you are responsible for securely communicating it to the user.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </div>

        <div className="flex justify-end gap-4 border-t pt-4">
          <Button type="button" variant="outline" onClick={() => router.push("/admin/users")} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" className="btn-dark" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              "Create User"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
