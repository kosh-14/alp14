import React, { useState, useEffect } from "react";
import {
  Container,
  Grid,
  Paper,
  Typography,
  TextField,
  Slider,
  Button,
  Box,
  Card,
  CardContent,
  Alert,
  Divider,
  IconButton,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Switch,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  LinearProgress,
} from "@mui/material";
import {
  Calculate,
  Notifications,
  CalendarToday,
  TrendingUp,
  Payment,
  Schedule,
  Delete,
  Edit,
  AddAlert,
  CheckCircle,
  Warning,
} from "@mui/icons-material";
import { format } from "date-fns";
import { styled } from "@mui/material/styles";

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  borderRadius: theme.spacing(2),
  boxShadow: "0 8px 32px rgba(0, 0, 0, 0.08)",
  background: "linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)",
}));

const EmiCard = styled(Card)(({ theme }) => ({
  background: "linear-gradient(135deg, #1a237e 0%, #283593 100%)",
  color: "white",
  borderRadius: theme.spacing(2),
  padding: theme.spacing(3),
}));

function App() {
  // State for mortgage inputs
  const [mortgageData, setMortgageData] = useState({
    purchasePrice: 500000,
    downPayment: 100000,
    loanTerm: 30,
    interestRate: 5.5,
  });

  // State for calculation results
  const [calculation, setCalculation] = useState({
    loanAmount: 0,
    monthlyEMI: 0,
    totalInterest: 0,
    totalPayment: 0,
  });

  // State for payment tracking
  const [payments, setPayments] = useState([]);
  const [nextPayment, setNextPayment] = useState("");
  const [reminderEnabled, setReminderEnabled] = useState(true);

  // State for reminders
  const [reminders, setReminders] = useState([]);
  const [newReminder, setNewReminder] = useState({
    title: "",
    date: format(new Date(), "yyyy-MM-dd"),
    amount: 0,
  });

  // State for dialogs
  const [reminderDialogOpen, setReminderDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [newPayment, setNewPayment] = useState({
    date: format(new Date(), "yyyy-MM-dd"),
    amount: 0,
    note: "",
  });

  // Calculate mortgage on initial load and when data changes
  useEffect(() => {
    calculateMortgage();
    generateSamplePayments();
    generateSampleReminders();
  }, [mortgageData]);

  const calculateMortgage = () => {
    const { purchasePrice, downPayment, loanTerm, interestRate } = mortgageData;

    // Calculate loan amount
    const loanAmount = purchasePrice - downPayment;

    // Monthly interest rate
    const monthlyRate = interestRate / 100 / 12;

    // Number of payments
    const numberOfPayments = loanTerm * 12;

    // Calculate EMI using the formula
    const emi =
      (loanAmount *
        (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments))) /
      (Math.pow(1 + monthlyRate, numberOfPayments) - 1);

    // Total payment over loan term
    const totalPayment = emi * numberOfPayments;
    const totalInterest = totalPayment - loanAmount;

    setCalculation({
      loanAmount,
      monthlyEMI: emi,
      totalInterest,
      totalPayment,
    });

    // Set next payment amount
    setNextPayment(emi.toFixed(2));
  };

  const generateSamplePayments = () => {
    const samplePayments = [];
    const today = new Date();
    const emiAmount = calculation.monthlyEMI || 2500;

    for (let i = 0; i < 5; i++) {
      const paymentDate = new Date(today);
      paymentDate.setMonth(paymentDate.getMonth() - i);

      samplePayments.push({
        id: i + 1,
        date: format(paymentDate, "MMM dd, yyyy"),
        amount: emiAmount,
        status: i === 0 ? "Pending" : "Paid",
        note: `EMI Payment ${i + 1}`,
      });
    }

    setPayments(samplePayments);
  };

  const generateSampleReminders = () => {
    const sampleReminders = [
      {
        id: 1,
        title: "Quarterly Insurance Payment",
        date: format(
          new Date(new Date().setMonth(new Date().getMonth() + 3)),
          "MMM dd, yyyy"
        ),
        amount: 1200,
        active: true,
      },
      {
        id: 2,
        title: "Property Tax Due",
        date: format(
          new Date(new Date().setMonth(new Date().getMonth() + 6)),
          "MMM dd, yyyy"
        ),
        amount: 3500,
        active: true,
      },
    ];

    setReminders(sampleReminders);
  };

  const handleInputChange = (field) => (event) => {
    setMortgageData({
      ...mortgageData,
      [field]: parseFloat(event.target.value) || 0,
    });
  };

  const handleAddPayment = () => {
    const payment = {
      id: payments.length + 1,
      date: newPayment.date,
      amount: parseFloat(newPayment.amount),
      status: "Paid",
      note: newPayment.note || "Additional Payment",
    };

    setPayments([payment, ...payments]);
    setNewPayment({
      date: format(new Date(), "yyyy-MM-dd"),
      amount: 0,
      note: "",
    });
    setPaymentDialogOpen(false);
  };

  const handleAddReminder = () => {
    const reminder = {
      id: reminders.length + 1,
      title: newReminder.title,
      date: newReminder.date,
      amount: parseFloat(newReminder.amount),
      active: true,
    };

    setReminders([reminder, ...reminders]);
    setNewReminder({
      title: "",
      date: format(new Date(), "yyyy-MM-dd"),
      amount: 0,
    });
    setReminderDialogOpen(false);
  };

  const toggleReminder = (id) => {
    setReminders(
      reminders.map((reminder) =>
        reminder.id === id
          ? { ...reminder, active: !reminder.active }
          : reminder
      )
    );
  };

  const deleteReminder = (id) => {
    setReminders(reminders.filter((reminder) => reminder.id !== id));
  };

  const deletePayment = (id) => {
    setPayments(payments.filter((payment) => payment.id !== id));
  };

  // Calculate payment progress
  const paidAmount = payments
    .filter((p) => p.status === "Paid")
    .reduce((sum, p) => sum + p.amount, 0);

  const remainingAmount = calculation.loanAmount - paidAmount;
  const progress = (paidAmount / calculation.loanAmount) * 100;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4, textAlign: "center" }}>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 700,
            color: "#1a237e",
            mb: 1,
          }}
        >
          <Payment sx={{ mr: 2, verticalAlign: "middle" }} />
          Smart Mortgage Calculator
        </Typography>
        <Typography variant="h6" color="textSecondary">
          Plan your loan, calculate EMI, and track payments effortlessly
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left Column - Calculator */}
        <Grid item xs={12} md={6}>
          <StyledPaper>
            <Typography
              variant="h5"
              sx={{ mb: 3, display: "flex", alignItems: "center" }}
            >
              <Calculate sx={{ mr: 2, color: "#1a237e" }} />
              Mortgage Calculator
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Purchase Price"
                  type="number"
                  value={mortgageData.purchasePrice}
                  onChange={handleInputChange("purchasePrice")}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">$</InputAdornment>
                    ),
                  }}
                  variant="outlined"
                />
                <Slider
                  value={mortgageData.purchasePrice}
                  onChange={handleInputChange("purchasePrice")}
                  min={50000}
                  max={2000000}
                  step={50000}
                  sx={{ mt: 1 }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Down Payment"
                  type="number"
                  value={mortgageData.downPayment}
                  onChange={handleInputChange("downPayment")}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">$</InputAdornment>
                    ),
                  }}
                  variant="outlined"
                />
                <Slider
                  value={mortgageData.downPayment}
                  onChange={handleInputChange("downPayment")}
                  min={0}
                  max={mortgageData.purchasePrice}
                  step={10000}
                  sx={{ mt: 1 }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Loan Term (Years)"
                  type="number"
                  value={mortgageData.loanTerm}
                  onChange={handleInputChange("loanTerm")}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">years</InputAdornment>
                    ),
                  }}
                  variant="outlined"
                />
                <Slider
                  value={mortgageData.loanTerm}
                  onChange={handleInputChange("loanTerm")}
                  min={5}
                  max={40}
                  step={5}
                  sx={{ mt: 1 }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Interest Rate"
                  type="number"
                  value={mortgageData.interestRate}
                  onChange={handleInputChange("interestRate")}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">%</InputAdornment>
                    ),
                  }}
                  variant="outlined"
                />
                <Slider
                  value={mortgageData.interestRate}
                  onChange={handleInputChange("interestRate")}
                  min={1}
                  max={15}
                  step={0.1}
                  sx={{ mt: 1 }}
                />
              </Grid>

              <Grid item xs={12}>
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={calculateMortgage}
                  sx={{
                    py: 1.5,
                    background:
                      "linear-gradient(135deg, #1a237e 0%, #283593 100%)",
                    "&:hover": {
                      background:
                        "linear-gradient(135deg, #283593 0%, #3949ab 100%)",
                    },
                  }}
                  startIcon={<Calculate />}
                >
                  Calculate EMI
                </Button>
              </Grid>
            </Grid>
          </StyledPaper>

          {/* Payment Tracking */}
          <StyledPaper sx={{ mt: 3 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 3,
              }}
            >
              <Typography
                variant="h5"
                sx={{ display: "flex", alignItems: "center" }}
              >
                <Schedule sx={{ mr: 2, color: "#1a237e" }} />
                Payment Tracking
              </Typography>
              <Button
                variant="outlined"
                startIcon={<AddAlert />}
                onClick={() => setPaymentDialogOpen(true)}
              >
                Add Payment
              </Button>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Payment Progress
              </Typography>
              <LinearProgress
                variant="determinate"
                value={Math.min(progress, 100)}
                sx={{ height: 10, borderRadius: 5, mb: 1 }}
              />
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2">
                  Paid: ${paidAmount.toLocaleString()}
                </Typography>
                <Typography variant="body2">
                  Remaining: ${remainingAmount.toLocaleString()}
                </Typography>
              </Box>
            </Box>

            <List>
              {payments.map((payment) => (
                <ListItem
                  key={payment.id}
                  sx={{
                    bgcolor: payment.status === "Paid" ? "#e8f5e9" : "#fff3e0",
                    mb: 1,
                    borderRadius: 1,
                  }}
                >
                  <ListItemText
                    primary={
                      <Typography variant="body1" fontWeight="medium">
                        {payment.note}
                      </Typography>
                    }
                    secondary={
                      <>
                        <Typography variant="body2" component="span">
                          {payment.date}
                        </Typography>
                        <Typography
                          variant="body2"
                          component="span"
                          sx={{ ml: 2 }}
                        >
                          • Status:
                          <Chip
                            label={payment.status}
                            size="small"
                            color={
                              payment.status === "Paid" ? "success" : "warning"
                            }
                            sx={{ ml: 1 }}
                          />
                        </Typography>
                      </>
                    }
                  />
                  <ListItemSecondaryAction>
                    <Typography variant="h6" color="primary" sx={{ mr: 2 }}>
                      ${payment.amount.toLocaleString()}
                    </Typography>
                    <IconButton
                      edge="end"
                      onClick={() => deletePayment(payment.id)}
                    >
                      <Delete />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          </StyledPaper>
        </Grid>

        {/* Right Column - Results & Reminders */}
        <Grid item xs={12} md={6}>
          {/* Results Card */}
          <EmiCard>
            <Typography
              variant="h5"
              sx={{ mb: 3, display: "flex", alignItems: "center" }}
            >
              <TrendingUp sx={{ mr: 2 }} />
              Loan Summary
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Loan Amount
                </Typography>
                <Typography variant="h4" sx={{ mt: 1 }}>
                  ${calculation.loanAmount.toLocaleString()}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Monthly EMI
                </Typography>
                <Typography variant="h4" sx={{ mt: 1 }}>
                  ${calculation.monthlyEMI.toFixed(2)}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Total Interest
                </Typography>
                <Typography variant="h5" sx={{ mt: 1, color: "#ff9800" }}>
                  ${calculation.totalInterest.toLocaleString()}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Total Payment
                </Typography>
                <Typography variant="h5" sx={{ mt: 1, color: "#4caf50" }}>
                  ${calculation.totalPayment.toLocaleString()}
                </Typography>
              </Grid>
            </Grid>

            <Divider sx={{ my: 3, bgcolor: "rgba(255,255,255,0.2)" }} />

            <Box sx={{ textAlign: "center" }}>
              <Typography variant="body1" sx={{ mb: 1 }}>
                Next Payment Due
              </Typography>
              <Typography variant="h3" sx={{ mb: 2 }}>
                ${nextPayment}
              </Typography>
              <Chip
                icon={<CalendarToday />}
                label={`Due on ${format(
                  new Date(new Date().setDate(new Date().getDate() + 30)),
                  "MMM dd, yyyy"
                )}`}
                sx={{
                  bgcolor: "rgba(255,255,255,0.2)",
                  color: "white",
                  fontWeight: "medium",
                }}
              />
            </Box>
          </EmiCard>

          {/* Reminders Section */}
          <StyledPaper sx={{ mt: 3 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 3,
              }}
            >
              <Typography
                variant="h5"
                sx={{ display: "flex", alignItems: "center" }}
              >
                <Notifications sx={{ mr: 2, color: "#1a237e" }} />
                Payment Reminders
                <Switch
                  checked={reminderEnabled}
                  onChange={(e) => setReminderEnabled(e.target.checked)}
                  color="primary"
                  sx={{ ml: 2 }}
                />
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddAlert />}
                onClick={() => setReminderDialogOpen(true)}
                disabled={!reminderEnabled}
              >
                Add Reminder
              </Button>
            </Box>

            {reminderEnabled ? (
              <List>
                {reminders.map((reminder) => (
                  <ListItem
                    key={reminder.id}
                    sx={{
                      bgcolor: reminder.active ? "#e3f2fd" : "#f5f5f5",
                      mb: 1,
                      borderRadius: 1,
                    }}
                  >
                    <ListItemText
                      primary={
                        <Typography variant="body1" fontWeight="medium">
                          {reminder.title}
                        </Typography>
                      }
                      secondary={
                        <>
                          <Typography variant="body2" component="span">
                            Due: {reminder.date}
                          </Typography>
                          <Typography
                            variant="body2"
                            component="span"
                            sx={{ ml: 2 }}
                          >
                            • Amount: ${reminder.amount.toLocaleString()}
                          </Typography>
                        </>
                      }
                    />
                    <ListItemSecondaryAction>
                      <Switch
                        checked={reminder.active}
                        onChange={() => toggleReminder(reminder.id)}
                        color="primary"
                      />
                      <IconButton
                        edge="end"
                        onClick={() => deleteReminder(reminder.id)}
                        sx={{ ml: 1 }}
                      >
                        <Delete />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            ) : (
              <Alert severity="info">
                Reminders are currently disabled. Enable them to get payment
                notifications.
              </Alert>
            )}

            <Alert severity="warning" sx={{ mt: 3 }} icon={<Warning />}>
              <Typography variant="body2" fontWeight="medium">
                Important: Late payments may affect your credit score and incur
                additional fees.
              </Typography>
            </Alert>
          </StyledPaper>

          {/* Tips Section */}
          <StyledPaper sx={{ mt: 3 }}>
            <Typography
              variant="h6"
              sx={{ mb: 2, display: "flex", alignItems: "center" }}
            >
              <CheckCircle sx={{ mr: 2, color: "#4caf50" }} />
              Smart Mortgage Tips
            </Typography>
            <List dense>
              <ListItem>
                <ListItemText
                  primary="Make extra payments when possible to reduce total interest"
                  secondary="Even small additional payments can save thousands in interest"
                />
              </ListItem>
              <Divider />
              <ListItem>
                <ListItemText
                  primary="Consider bi-weekly payments instead of monthly"
                  secondary="This results in one extra payment per year, reducing loan term"
                />
              </ListItem>
              <Divider />
              <ListItem>
                <ListItemText
                  primary="Review interest rates annually"
                  secondary="Refinance if rates drop significantly to save on interest"
                />
              </ListItem>
            </List>
          </StyledPaper>
        </Grid>
      </Grid>

      {/* Add Payment Dialog */}
      <Dialog
        open={paymentDialogOpen}
        onClose={() => setPaymentDialogOpen(false)}
      >
        <DialogTitle>Add Payment Record</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Payment Date"
                type="date"
                value={newPayment.date}
                onChange={(e) =>
                  setNewPayment({ ...newPayment, date: e.target.value })
                }
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Amount"
                type="number"
                value={newPayment.amount}
                onChange={(e) =>
                  setNewPayment({ ...newPayment, amount: e.target.value })
                }
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">$</InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Note"
                value={newPayment.note}
                onChange={(e) =>
                  setNewPayment({ ...newPayment, note: e.target.value })
                }
                placeholder="e.g., EMI Payment, Extra Payment, etc."
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPaymentDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleAddPayment}
            variant="contained"
            disabled={!newPayment.amount || newPayment.amount <= 0}
          >
            Add Payment
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Reminder Dialog */}
      <Dialog
        open={reminderDialogOpen}
        onClose={() => setReminderDialogOpen(false)}
      >
        <DialogTitle>Add Payment Reminder</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Reminder Title"
                value={newReminder.title}
                onChange={(e) =>
                  setNewReminder({ ...newReminder, title: e.target.value })
                }
                placeholder="e.g., Property Tax, Insurance, etc."
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Due Date"
                type="date"
                value={newReminder.date}
                onChange={(e) =>
                  setNewReminder({ ...newReminder, date: e.target.value })
                }
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Amount"
                type="number"
                value={newReminder.amount}
                onChange={(e) =>
                  setNewReminder({ ...newReminder, amount: e.target.value })
                }
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">$</InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReminderDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleAddReminder}
            variant="contained"
            disabled={
              !newReminder.title ||
              !newReminder.amount ||
              newReminder.amount <= 0
            }
          >
            Add Reminder
          </Button>
        </DialogActions>
      </Dialog>

      {/* Footer */}
      <Box
        sx={{
          mt: 4,
          pt: 3,
          borderTop: "1px solid #e0e0e0",
          textAlign: "center",
        }}
      >
        <Typography variant="body2" color="textSecondary">
          Note: This calculator provides estimates only. Actual loan terms may
          vary based on credit score and lender policies.
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
          © 2024 Smart Mortgage Calculator. For demonstration purposes.
        </Typography>
      </Box>
    </Container>
  );
}

export default App;
