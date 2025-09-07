import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import { useEffect, useState } from "react";
import Api from "../../api/Api";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Endpoint } from "../../api/Endpoint";
import TableComponent from "../../components/TableComponent";
import { Delete, Edit } from "@mui/icons-material";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: theme.palette.common.black,
    color: theme.palette.common.white,
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 14,
  },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  "&:nth-of-type(odd)": {
    backgroundColor: theme.palette.action.hover,
  },
  // hide last border
  "&:last-child td, &:last-child th": {
    border: 0,
  },
}));

const Allproduct = () => {
  const navigate = useNavigate();
  const [product, setProduct] = useState([]);
  // let page = 1;

  const [page, setPage] = useState(1);
  let perpage = 5;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const respose = await Api.post(Endpoint?.product?.list, {
          page,
          perpage,
        });
        console.log("list product res: ", respose?.data);
        setProduct(respose?.data);
        // console.log("useeffct product: ", product);
      } catch (error) {
        console.log(error);
      }
    };
    fetchData();
  }, [page, perpage]);

  const products = product?.data || [];

  const totalPages = product?.totalPages || 1;

  const handleDelete = async (id) => {
    try {
      const response = await Api.post(Endpoint?.product?.remove, { id });
      if (response?.data?.status === 200) {
        toast.success("Product deleted successfully");
        setProduct((prev) => ({
          ...prev,
          data: prev.data.filter((item) => item._id !== id),
        }));
      } else {
        toast.error(response?.data?.message || "Failed to delete product");
      }
    } catch (error) {
      console.log(error);
      toast.error("Error deleting product");
    }
  };

  const handelEdit = (id) => {
    navigate(`/dashboard/update-products/${id}`);
  };

  // if (!products.length) {
  //   return (
  //     <Box
  //       display="flex"
  //       justifyContent="center"
  //       alignItems="center"
  //       minHeight="100vh"
  //     >
  //       <Typography variant="h6" color="text.secondary">
  //         No products available.
  //       </Typography>
  //     </Box>
  //   );
  // }

  const columns = [
    { field: "_id", headerName: "ID" },
    { field: "title", headerName: "Title" },
    { field: "description", headerName: "Description" },
    { field: "status", headerName: "Status" },
    // { field: "image", headerName: "image" },
  ];

  const renderActions = (row) => (
    <>
      <Edit
        color="primary"
        style={{ cursor: "pointer", marginRight: 8 }}
        onClick={() => handelEdit(row._id)}
      />
      <Delete
        color="error"
        style={{ cursor: "pointer" }}
        onClick={() => handleDelete(row._id)}
      />
    </>
  );

  return (
    <>
      {/* <TableContainer component={Paper}>
        <Table sx={{ minWidth: 700 }} aria-label="customized table">
          <TableHead>
            <TableRow>
              <StyledTableCell>Product Image</StyledTableCell>
              <StyledTableCell>Product Name</StyledTableCell>
              <StyledTableCell>Description</StyledTableCell>
              <StyledTableCell>Edit/ Delete</StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {products.map((row) => (
              <StyledTableRow key={row.name}>
                <StyledTableCell component="th" scope="row" sx={{ width: 200 }}>
                  <Box
                    component="img"
                    src={row.image}
                    alt={row.name}
                    loading="lazy"
                    sx={{
                      width: 100,
                      height: 100,
                      objectFit: "contain",
                    }}
                  />
                </StyledTableCell>
                <StyledTableCell>{row.name}</StyledTableCell>
                <StyledTableCell>{row.description}</StyledTableCell>
                <StyledTableCell>
                  <Button variant="outlined" color="primary">
                    View
                  </Button>
                  &nbsp;&nbsp;
                  <Button
                    variant="outlined"
                    color="secondary"
                    // onClick={() => navigate(`/admin/update-products/${row.id}`)}
                  >
                    Edit
                  </Button>
                  &nbsp;&nbsp;
                  <Button
                    variant="outlined"
                    color="error"
                    onClick={() => handleDelete(row.id)}
                  >
                    Delete
                  </Button>
                </StyledTableCell>
              </StyledTableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer> */}

      <TableComponent
        columns={columns}
        rows={products}
        actions={renderActions}
        page={page}
        totalPages={totalPages}
        onPageChange={(_, value) => setPage(value)}
      />
    </>
  );
};

export default Allproduct;
