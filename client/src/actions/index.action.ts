"use server";

import z from "zod";
import { HttpStatusCode } from "axios";

import { RegisterSchema } from "@/components/register-form";
import { ActionResponseType, UserType } from "@/types";
import api from "@/lib/axios-server";

export const registerAction = async (
  data: z.infer<typeof RegisterSchema>
): Promise<ActionResponseType> => {
  try {
    const response = await api.post(`/auth/register`, {
      username: data.username,
      email: data.email,
      password: data.password,
    });

    if (response.status !== HttpStatusCode.Created) {
      return {
        success: false,
        message: response.data.message,
      };
    }

    return {
      success: true,
      message: response.data.message,
      redirectTo: `/login`,
    };
  } catch (error) {
    console.log("Register Action Error");
    console.log(error);
    return {
      success: false,
      message: "Internal server error. Please try again.",
    };
  }
};

export const getProfileDataAction = async (): Promise<UserType | null> => {
  try {
    const response = await api.get(`/auth/profile-data`);

    if (response.status !== HttpStatusCode.Ok) {
      return null;
    }

    return response.data.user;
  } catch (error) {
    console.log("Get Profile Data Action Error");
    console.log(error);
    return null;
  }
};
