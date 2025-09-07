import { styled } from "@mui/material/styles";
import {
  Typography,
  Button,
  Grid,
  CircularProgress,
  Paper,
  Box,
} from "@mui/material";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import Api from "../../api/Api";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import Dynamicinput from "../../components/Dynamicinput";
import { Endpoint } from "../../api/Endpoint";
import { toast } from "sonner";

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
  width: 400,
  margin: "32px auto",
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
  title: yup.string().required("Title is required"),
  description: yup
    .string()
    .min(10, "Description must be at least 10 characters")
    .required("Description is required"),
  image: yup
    .mixed()
    .test("required", "Image is required", function (file) {
      // Only required if not updating (no id)
      const { id } = this.options.context || {};
      if (!id && !file) return false;
      return true;
    })
    .test("fileType", "Only JPG, PNG, or GIF images are allowed.", (file) => {
      if (!file) return true; // Skip if not uploading
      const validTypes = ["image/jpeg", "image/png", "image/jpg", "image/gif"];
      return validTypes.includes(file.type);
    })
    .test("fileSize", "Image size must be less than 2MB.", (file) => {
      if (!file) return true; // Skip if not uploading
      return file.size <= MAX_IMAGE_SIZE;
    }),
});

const Addproducts = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageName, setImageName] = useState("");

  const {
    setValue,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema, { context: { id } }),
    defaultValues: {
      title: "",
      description: "",
      image: null,
    },
  });

  // Fetch product data if editing
  useEffect(() => {
    if (id) {
      setLoading(true);
      Api.get(`${Endpoint.product.details}/${id}`)
        .then((res) => {
          const data = res?.data?.data;
          reset({
            title: data.title || "",
            description: data.description || "",
            image: null,
          });
          setImagePreview(data.image);
          setImageName(data.image?.split("/").pop() || "");
        })
        .catch(() => {
          toast.error("Failed to fetch product details");
        })
        .finally(() => setLoading(false));
    } else {
      reset();
      setImagePreview(null);
      setImageName("");
    }
  
  }, [id, reset]);

  // Clean up preview URL on unmount
  useEffect(() => {
    return () => {
      if (imagePreview && typeof imagePreview === "object") {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("description", data.description);

      if (data.image) {
        formData.append("image", data.image);
      }

      let response;
      if (id) {
        formData.append("id", id);
        response = await Api.post(Endpoint.product.update, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success(response.data.message || "Product updated successfully");
        navigate("/dashboard/product-list");
      } else {
        response = await Api.post(Endpoint.product.create, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success(response.data.message || "Product added successfully");
        // navigate("/dashboard/product-list");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          (id ? "Failed to update product" : "Failed to add product")
      );
    } finally {
      reset();
      setImagePreview(null);
      setImageName("");
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setValue("image", file, { shouldValidate: true });
      if (imagePreview && typeof imagePreview === "object") {
        URL.revokeObjectURL(imagePreview);
      }
      setImagePreview(URL.createObjectURL(file));
      setImageName(file.name);
    } else {
      if (imagePreview && typeof imagePreview === "object") {
        URL.revokeObjectURL(imagePreview);
      }
      setImagePreview(null);
      setImageName("");
      setValue("image", null, { shouldValidate: true });
    }
  };

  const disableAll = loading || isSubmitting;

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
    >
      <StyledPaper elevation={16}>
        <Typography
          variant="h5"
          fontWeight={700}
          align="center"
          gutterBottom
          component="div"
        >
          {id ? "Update Product" : "Add Product"}
        </Typography>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Dynamicinput
            name="title"
            label="Title"
            placeholder="Enter product title"
            control={control}
            errors={errors}
            disabled={disableAll}
          />
          <Dynamicinput
            name="description"
            label="Description"
            placeholder="Enter product description"
            control={control}
            errors={errors}
            multiline
            minRows={3}
            disabled={disableAll}
          />

          <Button
            component="label"
            role={undefined}
            variant="contained"
            tabIndex={-1}
            startIcon={<CloudUploadIcon />}
            sx={{ width: "100%", marginTop: 1 }}
            disabled={disableAll}
          >
            {imageName ? imageName : "Upload Product Image"}
            <VisuallyHiddenInput
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              disabled={disableAll}
            />
          </Button>

          {errors.image && (
            <Typography color="error" variant="body2" sx={{ mt: 1, mb: 1 }}>
              {errors.image.message}
            </Typography>
          )}

          {imagePreview && (
            <img
              src={imagePreview}
              alt="Product Preview"
              style={{
                width: "100px",
                height: "100px",
                objectFit: "cover",
                borderRadius: "8px",
                marginTop: 16,
                display: "block",
                marginLeft: "auto",
                marginRight: "auto",
              }}
            />
          )}

          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            size="large"
            sx={{ borderRadius: 2, fontWeight: 600, py: 1.5, mt: 3 }}
            disabled={disableAll}
          >
            {loading ? (
              <>
                {id ? "Updating..." : "Submitting..."}
                <CircularProgress size={20} sx={{ ml: 2, color: "inherit" }} />
              </>
            ) : (
              <>{id ? "Update Product" : "Add Product"}</>
            )}
          </Button>
        </form>
      </StyledPaper>

      {loading && (
        <Box
          sx={{
            position: "fixed",
            inset: 0,
            bgcolor: "rgba(0,0,0,0.25)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CircularProgress size={56} color="primary" />
        </Box>
      )}
    </Grid>
  );
};

export default Addproducts;
