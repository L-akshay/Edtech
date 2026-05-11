"use client";

import { FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import {
  changeStudentPassword,
  updateStudentProfile,
  type StudentSettingsActionResult,
} from "@/app/(dashboard)/student/settings/actions";
import { COMMON_TIMEZONES, type CommonTimezone } from "@/lib/timezones";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface StudentSettingsFormProps {
  user: {
    name: string;
    phone: string;
    avatar: string;
    timezone: CommonTimezone;
  };
}

const emptyResult: StudentSettingsActionResult = {
  ok: true,
  message: "",
};

export function StudentSettingsForm({ user }: StudentSettingsFormProps) {
  const router = useRouter();
  const [profilePending, startProfileTransition] = useTransition();
  const [passwordPending, startPasswordTransition] = useTransition();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [avatar, setAvatar] = useState(user.avatar);
  const [timezone, setTimezone] = useState<CommonTimezone>(user.timezone);
  const [profileResult, setProfileResult] = useState(emptyResult);
  const [passwordResult, setPasswordResult] = useState(emptyResult);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startProfileTransition(async () => {
      const result = await updateStudentProfile({
        name,
        phone,
        avatar,
        timezone,
      });
      setProfileResult(result);

      if (result.ok) {
        router.refresh();
      }
    });
  }

  function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startPasswordTransition(async () => {
      const result = await changeStudentPassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setPasswordResult(result);

      if (result.ok) {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProfileSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium">
                Name
              </label>
              <Input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={profilePending}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="phone" className="text-sm font-medium">
                Phone
              </label>
              <Input
                id="phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                disabled={profilePending}
                placeholder="+91..."
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="avatar" className="text-sm font-medium">
                Avatar URL
              </label>
              <Input
                id="avatar"
                value={avatar}
                onChange={(event) => setAvatar(event.target.value)}
                disabled={profilePending}
                placeholder="https://..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Timezone</label>
              <Select
                value={timezone}
                onValueChange={(value) => {
                  const nextTimezone = COMMON_TIMEZONES.find(
                    (timezoneOption) => timezoneOption === value
                  );

                  if (nextTimezone) {
                    setTimezone(nextTimezone);
                  }
                }}
                disabled={profilePending}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select timezone" />
                </SelectTrigger>
                <SelectContent>
                  {COMMON_TIMEZONES.map((timezoneOption) => (
                    <SelectItem key={timezoneOption} value={timezoneOption}>
                      {timezoneOption}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {profileResult.message ? (
              <p
                className={`text-sm ${
                  profileResult.ok ? "text-green-700" : "text-destructive"
                }`}
              >
                {profileResult.message}
              </p>
            ) : null}

            <Button type="submit" className="btn-dark" disabled={profilePending}>
              {profilePending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Save profile
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="currentPassword" className="text-sm font-medium">
                Current password
              </label>
              <Input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                disabled={passwordPending}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="newPassword" className="text-sm font-medium">
                New password
              </label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                disabled={passwordPending}
                minLength={8}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium">
                Confirm password
              </label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                disabled={passwordPending}
                minLength={8}
                required
              />
            </div>

            {passwordResult.message ? (
              <p
                className={`text-sm ${
                  passwordResult.ok ? "text-green-700" : "text-destructive"
                }`}
              >
                {passwordResult.message}
              </p>
            ) : null}

            <Button type="submit" className="btn-dark" disabled={passwordPending}>
              {passwordPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Change password
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
