import {
  CodeFormSchema,
  CodeFormValues,
  SignUpFormValues,
  signupSchema,
} from "@/lib/schemas/auth";
import { useAuth, useSignUp } from "@clerk/expo";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, router } from "expo-router";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const SignUpScreen = () => {
  const { signUp, errors, fetchStatus } = useSignUp();
  const { isSignedIn } = useAuth();

  const [email, setEmail] = useState("");

  const {
    control,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signupSchema),
    mode: "onBlur",
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
    },
  });

  const {
    control: codeControl,
    handleSubmit: codeHandleSubmit,
    formState: { errors: codeFormErrors },
  } = useForm<CodeFormValues>({
    resolver: zodResolver(CodeFormSchema),
    mode: "onBlur",
    defaultValues: {
      code: "",
    },
  });

  const onSignUpPress = async (values: SignUpFormValues) => {
    setEmail(values.email);
    // TODO: Implement sign up logic

    const { error } = await signUp.password({
      firstName: values.firstName,
      lastName: values.lastName,
      emailAddress: values.email,
      password: values.password,
    });

    if (error) {
      console.error("Sign up error:", JSON.stringify(error, null, 2));
      return;
    }

    if (!error) {
      await signUp.verifications.sendEmailCode();
    }
  };

  const onCodeVerifyPress = async ({ code }: { code: string }) => {
    await signUp.verifications.verifyEmailCode({ code });

    if (signUp.status === "complete") {
      // TODO: Navigate to next screen or show success message
      await signUp.finalize({
        navigate: ({ session, decorateUrl }) => {
          // TODO: Navigate to next screen

          if (session?.currentTask) return;

          // Navigate to home or dashboard

          const url = decorateUrl("/");
          router.replace(url as any);
        },
      });
    } else {
      console.log("Sign up not complete:", signUp);
      // Handle other statuses
    }
  };

  const isLoading = fetchStatus === "fetching";

  if (signUp.status === "complete" || isSignedIn) {
    return null;
  }

  if (
    signUp.status === "missing_requirements" &&
    signUp.unverifiedFields.includes("email_address") &&
    signUp.missingFields.length === 0
  ) {
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 bg-brand-body"
      >
        <ScrollView
          contentContainerClassName="flex-grow justify-center px-6 py-10"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View>
            <Image
              source={require("../../assets/images/logo.png")}
              className="w-48 h-52 -ml-8"
              resizeMode="contain"
            />

            <Text className="text-[#1A1D26] text-3xl font-bold mb-2">
              Verify Your Email
            </Text>

            <Text className="text-brand-text-muted text-base ">
              We've sent a code to {email}.
            </Text>

            <Controller
              control={codeControl}
              name="code"
              render={({ field: { onChange, value } }) => (
                <View className="mb-4">
                  <Text className="text-brand-text-primary text-base font-medium mb-2">
                    Verification Code
                  </Text>

                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    placeholder="Enter verification code"
                    placeholderTextColor="#9CA3AF"
                    className="border border-[#E8E6DF] bg-white rounded-xl px-4 py-3 text-[#1A1D26]"
                    keyboardType="number-pad"
                    maxLength={6}
                  />

                  {codeFormErrors.code && (
                    <Text className="text-red-500 text-sm mt-1">
                      {codeFormErrors.code.message}
                    </Text>
                  )}

                  {errors.fields?.code && (
                    <Text className="text-red-500 text-sm mt-1">
                      {errors.fields.code.message}
                    </Text>
                  )}
                </View>
              )}
            />

            <TouchableOpacity
              onPress={codeHandleSubmit(onCodeVerifyPress)}
              disabled={isLoading}
              className="bg-brand-blue rounded-lg py-4 mb-4"
            >
              <Text className="text-white text-center text-base font-semibold">
                Verify Code
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => signUp.verifications.sendEmailCode()}
              className="py-4"
            >
              <Text className="text-brand-blue text-base">
                I need a new code
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => signUp.reset()} className="py-4">
              <Text className="text-brand-blue text-base">Start Over</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-brand-body"
    >
      <View className="flex-1 justify-center px-6 -mt-16">
        <Image
          source={require("../../assets/images/logo.png")}
          className="w-48 h-52 -ml-8"
          resizeMode="contain"
        />
        <Text className="text-[#1A1D6] text-3xl font-bold mb-2">
          Create Account
        </Text>

        <Text className="text-brand-text-muted text-base mb-8">
          Track your money, powered by AI
        </Text>

        <View className="flex-row gap-3 mb-3">
          <Controller
            name="firstName"
            control={control}
            render={({ field: { onChange, value } }) => {
              return (
                <TextInput
                  className="flex-1 border-1 border-[#E8E6DF] bg-white rounded-xl 
                  rounded-lg px-4 py-3 text-[#1A1D26]"
                  placeholder="First Name"
                  value={value}
                  placeholderTextColor="#8A8D96"
                  onChangeText={onChange}
                  autoCapitalize="words"
                />
              );
            }}
          />

          <Controller
            name="lastName"
            control={control}
            render={({ field: { onChange, value } }) => {
              return (
                <TextInput
                  className="flex-1 border-1 border-[#E8E6DF] bg-white rounded-xl 
                  rounded-lg px-4 py-3 text-[#1A1D26]"
                  placeholder="Last Name"
                  value={value}
                  placeholderTextColor="#8A8D96"
                  onChangeText={onChange}
                  autoCapitalize="words"
                />
              );
            }}
          />
        </View>
        {(formErrors.firstName || formErrors.lastName) && (
          <Text className="text-brand-coral text-sm mb-4">
            {formErrors.firstName?.message || formErrors.lastName?.message}
          </Text>
        )}

        <Controller
          name="email"
          control={control}
          render={({ field: { onChange, value } }) => {
            return (
              <TextInput
                className=" border-1 border-[#E8E6DF] bg-white rounded-xl 
                  rounded-lg px-4 py-3 text-[#1A1D26] mb-2"
                placeholder="Email Address"
                value={value}
                placeholderTextColor="#8A8D96"
                onChangeText={onChange}
                autoCapitalize="words"
              />
            );
          }}
        />
        {formErrors.email && (
          <Text className="text-brand-coral text-sm mb-4">
            {formErrors.email.message}
          </Text>
        )}

        {errors?.fields?.emailAddress && (
          <Text className="text-brand-coral text-sm mb-4">
            {errors.fields.emailAddress.message}
          </Text>
        )}

        <Controller
          name="password"
          control={control}
          render={({ field: { onChange, value } }) => {
            return (
              <TextInput
                className=" border-1 border-[#E8E6DF] bg-white rounded-xl 
                  rounded-lg px-4 py-3 text-[#1A1D26] mb-4"
                placeholder="Password"
                value={value}
                placeholderTextColor="#8A8D96"
                onChangeText={onChange}
                autoCapitalize="words"
                secureTextEntry
              />
            );
          }}
        />
        {formErrors.password && (
          <Text className="text-brand-coral text-sm mb-4">
            {formErrors.password.message}
          </Text>
        )}

        {errors?.fields?.password && (
          <Text className="text-brand-coral text-sm mb-4">
            {errors.fields.password.message}
          </Text>
        )}

        <TouchableOpacity
          className="w-full bg-brand-blue py-4 rounded-xl items-center mb-4"
          disabled={isLoading}
          onPress={handleSubmit(onSignUpPress)}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-semibold text-base">Sign Up</Text>
          )}
        </TouchableOpacity>

        <View className="flex-row justify-center">
          <Text className="text-brand-text-muted text-semibold text-base">
            Already have an account?{" "}
            <Link href="/sign-in">
              <Text className="text-brand-blue font-semibold">Sign In</Text>
            </Link>
          </Text>
        </View>

        {/* Required by clerk for bot protection */}
        <View nativeID="clerk-captcha" />
      </View>
    </KeyboardAvoidingView>
  );
};

export default SignUpScreen;
