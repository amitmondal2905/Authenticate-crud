import { useState } from "react";
import {
  Avatar,
  Button,
  Grid,
  Link,
  Paper,
  Typography,
  CircularProgress,
} from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { styled } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toast } from "sonner";
import Cookies from "js-cookie";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import Api from "../api/Api";
import { Endpoint } from "../api/Endpoint";
import Dynamicinput from "../components/Dynamicinput";

const VisuallyHiddenInput = styled("input")({
  clip: "rect(0 0 0 0)",
  clipPath: "inset(50%)",
  height: 1,
  overflow: "hidden",
  position: "absolute",
  bottom: 0,
  left: 0,
  whiteSpace: "nowrap",
  width: "100%",
});

const paperStyle = {
  padding: 32,
  width: 360,
  margin: "32px auto",
};
const avatarStyle = {
  backgroundColor: "#1976d2",
  marginBottom: 16,
};
const btnStyle = {
  margin: "16px 0",
};

const StyledPaper = styled(Paper)(({ theme }) => ({
  ...paperStyle,
  [theme.breakpoints.down("sm")]: {
    width: "100%",
    padding: 16,
  },
}));

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB

const schema = yup.object({
  first_name: yup
    .string()
    .matches(/^[A-Za-z]+$/, "First name should not contain any numbers")
    .min(2, "First name must be at least 2 characters")
    .required("First name is required"),
  last_name: yup
    .string()
    .matches(/^[A-Za-z]+$/, "Last name should not contain any numbers")
    .min(2, "Last name must be at least 2 characters")
    .required("Last name is required"),
  email: yup
    .string()
    .email("Invalid email")
    .required("Email is required")
    .test("ends-with-com", "Email must end with .com", (value) =>
      value?.toLowerCase().endsWith(".com")
    ),
  password: yup
    .string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required")
    .matches(/[a-z]/, "Password must contain at least one lowercase letter")
    .matches(/[A-Z]/, "Password must contain at least one uppercase letter")
    .matches(/[0-9]/, "Password must contain at least one number")
    .matches(
      /[@$!%*?&]/,
      "Password must contain at least one special character"
    ),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password"), null], "Passwords must match")
    .required("Confirm password is required"),

  profile_pic: yup
    .mixed()
    .required("Profile image is required")
    .test("fileType", "Only JPG, PNG, or GIF images are allowed.", (file) => {
      if (!file) return false;
      const validTypes = ["image/jpeg", "image/png", "image/jpg", "image/gif"];
      return validTypes.includes(file.type);
    })
    .test("fileSize", "Image size must be less than 2MB.", (file) => {
      if (!file) return false;
      return file.size <= MAX_IMAGE_SIZE;
    }),
});

const Signup = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  // const [profilePic, setProfilePic] = useState(null);
  const [profilePicPreview, setProfilePicPreview] = useState(null);
  const [profilePicName, setProfilePicName] = useState("");

  const {
    setValue,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data) => {
    console.log("data", data);
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("first_name", data.first_name);
      formData.append("last_name", data.last_name);
      formData.append("email", data.email);
      formData.append("password", data.password);
      formData.append("profile_pic", data.profile_pic);

      const response = await Api.post(Endpoint?.Auth?.signup, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      console.log(response);

      if (response?.data?.status === 200) {
        Cookies.set("token", response?.data?.token, {
          expires: 1,
          sameSite: "strict",
        });
        setTimeout(() => {
          toast.success(response?.data?.message);
          navigate("/dashboard/product-list");
        }, 1000);
        reset();
      } else {
        toast.error(response?.data?.message);
        setLoading(true);
        setTimeout(() => {
          reset();
          setLoading(false);
        }, 1000);
      }
    } catch (e) {
      setLoading(false);
      toast(e.message || "Signup failed");
    }
  };

  const handleProfilePicChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setValue("profile_pic", file);
      setProfilePicPreview(URL.createObjectURL(file));
      setProfilePicName(file.name);
    } else {
      setProfilePicPreview(null);
      setProfilePicName("");
    }
  };

  const disableAll = loading || isSubmitting;

  return (
    <>
      <Grid
        container
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <StyledPaper elevation={6}>
          <Grid container direction="column" alignItems="center">
            <Avatar style={avatarStyle}>
              <PersonAddIcon />
            </Avatar>
            <Typography variant="h5" component="h2" gutterBottom>
              Sign Up
            </Typography>
          </Grid>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Dynamicinput
              name="first_name"
              label="First Name"
              placeholder="Enter first name"
              control={control}
              errors={errors}
              disabled={disableAll}
            />
            <Dynamicinput
              name="last_name"
              label="Last Name"
              placeholder="Enter last name"
              control={control}
              errors={errors}
              disabled={disableAll}
            />
            <Dynamicinput
              name="email"
              label="Email"
              type="email"
              placeholder="Enter email"
              control={control}
              errors={errors}
              disabled={disableAll}
            />
            <Dynamicinput
              name="password"
              label="Password"
              type="password"
              placeholder="Enter password"
              control={control}
              errors={errors}
              disabled={disableAll}
            />
            <Dynamicinput
              name="confirmPassword"
              label="Confirm Password"
              type="password"
              placeholder="Re-enter password"
              control={control}
              errors={errors}
              disabled={disableAll}
            />
            {/* Profile Pic Input */}
            {/* <InputLabel>Profile Image</InputLabel> */}
            {/* <input type="file" style={{ margin: "16px 0", width: "100%" }} /> */}

            <Button
              component="label"
              role={undefined}
              variant="contained"
              tabIndex={-1}
              startIcon={<CloudUploadIcon />}
              sx={{ width: "100%", marginTop: 1 }}
            >
              {profilePicName ? profilePicName : "Upload Profile Image"}
              <VisuallyHiddenInput
                type="file"
                accept="image/*"
                onChange={handleProfilePicChange}
                disabled={disableAll}
              />
            </Button>

            {errors.profile_pic && (
              <Typography color="error" variant="body2" sx={{ mt: 1, mb: 1 }}>
                {errors.profile_pic.message}
              </Typography>
            )}

            {profilePicPreview && (
              <img
                src={profilePicPreview}
                alt="Profile Preview"
                style={{
                  width: "100px",
                  height: "100px",
                  objectFit: "cover",
                  borderRadius: "50%",
                  marginTop: 16,
                  display: "block",
                  marginLeft: "auto",
                  marginRight: "auto",
                }}
              />
            )}
            {/* <FormControlLabel
              control={<Checkbox color="primary" disabled={disableAll} />}
              label="I agree to the Terms & Conditions"
              {...register("terms")}
            />
            <FormHelperText error={errors.terms}>
              {errors.terms?.message}
            </FormHelperText> */}
            <Button
              type="submit"
              color="primary"
              variant="contained"
              style={btnStyle}
              fullWidth
              disabled={disableAll}
            >
              {loading ? "Signing up..." : "Sign Up"}
            </Button>
          </form>

          <Typography sx={{ mt: 2 }}>
            Already have an account?{" "}
            <Link onClick={() => navigate("/")} style={{ cursor: "pointer" }}>
              Sign In
            </Link>
          </Typography>
        </StyledPaper>
      </Grid>

      {loading && (
        <Grid
          container
          justifyContent="center"
          alignItems="center"
          sx={{
            position: "fixed",
            inset: 0,
            bgcolor: "rgba(0,0,0,0.25)",
            zIndex: (theme) => theme.zIndex.modal + 1,
          }}
        >
          <CircularProgress size={56} />
        </Grid>
      )}
    </>
  );
};

export default Signup;
