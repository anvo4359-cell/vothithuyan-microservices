import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMsg: error?.message || "Lỗi hiển thị giao diện" };
  }

  componentDidCatch(error, info) {
    console.error("UI ErrorBoundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "32px", maxWidth: "600px", margin: "40px auto", background: "white", borderRadius: "12px", border: "1px solid #fecaca", textAlign: "center" }}>
          <h3 style={{ color: "#dc2626", margin: "0 0 10px 0" }}>⚠️ Trang gặp lỗi hiển thị</h3>
          <p style={{ color: "#64748b", fontSize: "14px", marginBottom: "18px" }}>{this.state.errorMsg}</p>
          <button
            onClick={() => {
              this.setState({ hasError: false, errorMsg: "" });
              window.location.reload();
            }}
            style={{ background: "#b45309", color: "white", border: "none", padding: "10px 20px", borderRadius: "8px", cursor: "pointer", fontWeight: 600 }}
          >
            🔄 Tải lại trang
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
