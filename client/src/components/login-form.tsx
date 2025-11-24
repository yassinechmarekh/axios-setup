"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";
import Cookies from "js-cookie";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import api from "@/lib/axios-client";
import { HttpStatusCode } from "axios";
import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import React from "react";

const LoginSchema = z.object({
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  password: z.string().min(8, {
    message: "Password must be at least 8 characters.",
  }),
});

const LoginForm = () => {
  const { fetchUser } = useAuth();

  const form = useForm<z.infer<typeof LoginSchema>>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const [isLoading, setIsLoading] = React.useState<boolean>(false);

  const router = useRouter();

  const loginHandler = async (data: z.infer<typeof LoginSchema>) => {
    try {
      setIsLoading(true);
      const result = await api.post(`/auth/login`, data);

      if (result.status !== HttpStatusCode.Ok) {
        if (result.data.message) {
          toast.error(result.data.message);
        } else {
          toast.error("Internal server error.", {
            description: "Something went wrong. Please try again.",
          });
        }
        return;
      }

      const accessToken = result.data.accessToken;
      if (!accessToken) {
        console.log("Access token not received.");
        toast.error("Internal server error.", {
          description: "Something went wrong. Please try again.",
        });
        return;
      }

      Cookies.set("accessToken", accessToken, {
        expires: 30,
      });

      await fetchUser();

      router.push("/");
    } catch (error) {
      console.log("Login Handler Error");
      console.log(error);
      toast.error("Internal server error.", {
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(loginHandler)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="m@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          className="w-full"
          disabled={isLoading || Object.keys(form.formState.errors).length > 0}
        >
          {isLoading ? "Loading..." : "Sign In"}
        </Button>
      </form>
    </Form>
  );
};

export default LoginForm;
