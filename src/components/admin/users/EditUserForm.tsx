"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";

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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { updateUser, deleteUser, resetUserPassword } from "@/app/(dashboard)/admin/users/actions";

const phoneRegex = /^(?:\+91\s?)?[0-9]{10}$/;

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(60, "Name too long"),
  phone: z.string().optional().nullable().refine((val) => !val || phoneRegex.test(val), "Invalid Indian phone number"),
  role: z.enum(["STUDENT", "TEACHER", "ADMIN", "SUPER_ADMIN"]),
  avatar: z.string().optional().nullable(),
});

interface EditUserFormProps {
  user: any;
  currentUserRole: string;
  currentUserId: string;
}

export function EditUserForm({ user, currentUserRole, currentUserId }: EditUserFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const isSelf = user.id === currentUserId;
  const isTargetSuperAdmin = user.role === "SUPER_ADMIN";
  const canModifyRole = !isSelf && (currentUserRole === "SUPER_ADMIN" || !isTargetSuperAdmin);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user.name || "",
      phone: user.phone || "",
      role: user.role,
      avatar: user.avatar || "",
    },
  });

  async function onSubmit(values: z.infer<typeof schema>) {
    setIsLoading(true);

    try {
      const result = await updateUser(user.id, values);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success("User updated successfully!");
      router.refresh();
    } catch (error) {
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      const result = await deleteUser(user.id);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("User deleted successfully!");
      router.push("/admin/users");
      router.refresh();
    } catch (error) {
      toast.error("An unexpected error occurred.");
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleResetPassword() {
    setIsResetting(true);
    try {
      const result = await resetUserPassword(user.id);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Password reset email sent to user!");
    } catch (error) {
      toast.error("An unexpected error occurred.");
    } finally {
      setIsResetting(false);
    }
  }

  return (
    <div className="space-y-6">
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
                    <Input placeholder="John Doe" disabled={isLoading} {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" disabled value={user.email} />
              </FormControl>
              <FormDescription>Email cannot be changed directly.</FormDescription>
            </FormItem>

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="+91 9876543210" disabled={isLoading} {...field} value={field.value || ""} />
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
                  <Select 
                    disabled={isLoading || !canModifyRole} 
                    onValueChange={field.onChange} 
                    defaultValue={field.value}
                  >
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
                  {!canModifyRole && isSelf && (
                    <FormDescription>You cannot change your own role.</FormDescription>
                  )}
                  {!canModifyRole && !isSelf && (
                    <FormDescription>You cannot modify a Super Admin's role.</FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex justify-between items-center border-t pt-4">
            <Button 
              type="button" 
              variant="secondary" 
              onClick={handleResetPassword} 
              disabled={isLoading || isResetting}
            >
              {isResetting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Send Password Reset
            </Button>
            
            <div className="flex gap-4">
              <Button type="button" variant="outline" onClick={() => router.push("/admin/users")} disabled={isLoading}>
                Cancel
              </Button>
              <Button type="submit" className="btn-dark" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Changes"}
              </Button>
            </div>
          </div>
        </form>
      </Form>

      <div className="bg-destructive/10 border-destructive/20 border rounded-lg p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-8">
        <div>
          <h3 className="text-lg font-semibold text-destructive">Danger Zone</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Permanently delete this user and all associated data. This action cannot be undone.
          </p>
        </div>
        
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="destructive" disabled={isSelf || (!canModifyRole && !isSelf) || isDeleting}>
              <Trash2 className="h-4 w-4 mr-2" />
              Delete User
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Are you absolutely sure?</DialogTitle>
              <DialogDescription>
                This action cannot be undone. This will permanently delete <strong>{user.name}</strong>'s account and remove their data from our servers.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" disabled={isDeleting}>Cancel</Button>
              <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
                {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Yes, delete user"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
