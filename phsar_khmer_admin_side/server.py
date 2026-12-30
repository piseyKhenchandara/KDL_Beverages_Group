from flask import Flask, request, send_file, jsonify
from flask_cors import CORS
import openpyxl
from openpyxl.chart import BarChart, LineChart, PieChart, AreaChart, Reference
from openpyxl.chart.label import DataLabelList
from openpyxl.styles import Font, PatternFill, Border, Side, Alignment
from openpyxl.utils import get_column_letter
import io
import json
from datetime import datetime

app = Flask(__name__)
CORS(app, origins=[
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
])

# ── Styling constants (matches frontend teal #0D9488) ──
HEADER_BG = "0D9488"        # teal
HEADER_FONT_COLOR = "FFFFFF" # white
TITLE_COLOR = "1F4E79"       # dark navy

def add_styled_table(ws, data, start_row=1):
    """Add a styled table with teal headers and borders."""
    thin_border = Border(
        left=Side(style='thin', color='E5E7EB'),
        right=Side(style='thin', color='E5E7EB'),
        top=Side(style='thin', color='E5E7EB'),
        bottom=Side(style='thin', color='E5E7EB'),
    )

    for i, row in enumerate(data):
        for j, val in enumerate(row):
            cell = ws.cell(row=start_row + i, column=j + 1, value=val)
            cell.border = thin_border
            if i == 0:  # Header row — teal bg, white bold text
                cell.font = Font(bold=True, color=HEADER_FONT_COLOR, size=11, name='Calibri')
                cell.fill = PatternFill(start_color=HEADER_BG, end_color=HEADER_BG, fill_type='solid')
                cell.alignment = Alignment(horizontal='center', vertical='center')
            elif isinstance(val, (int, float) and j > 0):
                cell.number_format = '#,##0'

def add_title(ws, text, row=1, col=1, size=16):
    """Add a styled title cell."""
    cell = ws.cell(row=row, column=col, value=text)
    cell.font = Font(bold=True, size=size, color=TITLE_COLOR, name='Calibri')
    return row  # return the row used


@app.route('/api/export-excel', methods=['POST'])
def export_excel():
    data = request.json

    wb = openpyxl.Workbook()
    wb.remove(wb.active)

    # ═══════════════════════════════════════════════════════════
    # Sheet 1: Summary — KPI bar chart (Current vs Previous)
    # ═══════════════════════════════════════════════════════════
    ws1 = wb.create_sheet('Summary')
    add_title(ws1, 'Executive Summary', row=1, size=16)
    ws1['A2'] = f'Generated: {datetime.now().strftime("%Y-%m-%d %H:%M")}'
    ws1['A2'].font = Font(italic=True, size=10, color='9CA3AF')

    summary_data = data['summary']
    add_styled_table(ws1, summary_data, start_row=4)

    # KPI bar chart — Current vs Previous
    chart1 = BarChart()
    chart1.type = "col"
    chart1.title = "KPI: Current vs Previous"
    chart1.y_axis.title = "Value"
    chart1.x_axis.title = "Metric"
    chart1.style = 10
    chart1.width = 22
    chart1.height = 14
    data_ref = Reference(ws1, min_col=2, min_row=4, max_col=3, max_row=4 + len(summary_data) - 1)
    cats_ref = Reference(ws1, min_col=1, min_row=5, max_row=4 + len(summary_data) - 1)
    chart1.add_data(data_ref, titles_from_data=True)
    chart1.set_categories(cats_ref)
    chart1.series[0].graphicalProperties.solidFill = "0D9488"  # Current = teal
    if len(chart1.series) > 1:
        chart1.series[1].graphicalProperties.solidFill = "9CA3AF"  # Previous = gray
    ws1.add_chart(chart1, "F2")

    for idx, w in enumerate([20, 16, 16, 12], 1):
        ws1.column_dimensions[get_column_letter(idx)].width = w

    # ═══════════════════════════════════════════════════════════
    # Sheet 2: Revenue — area/line chart over time
    # ═══════════════════════════════════════════════════════════
    ws2 = wb.create_sheet('Revenue')
    add_title(ws2, 'Revenue Trend', row=1, size=14)
    rev_data = data['revenue']
    add_styled_table(ws2, rev_data, start_row=3)

    chart2 = AreaChart()
    chart2.title = "Revenue Over Time"
    chart2.y_axis.title = "Revenue ($)"
    chart2.x_axis.title = "Period"
    chart2.style = 10
    chart2.width = 22
    chart2.height = 14
    data_ref = Reference(ws2, min_col=2, min_row=3, max_row=3 + len(rev_data) - 1)
    cats_ref = Reference(ws2, min_col=1, min_row=4, max_row=3 + len(rev_data) - 1)
    chart2.add_data(data_ref, titles_from_data=True)
    chart2.set_categories(cats_ref)
    chart2.series[0].graphicalProperties.solidFill = "0D9488"
    chart2.series[0].graphicalProperties.line.solidFill = "0D9488"
    ws2.add_chart(chart2, "D2")

    ws2.column_dimensions['A'].width = 14
    ws2.column_dimensions['B'].width = 16

    # ═══════════════════════════════════════════════════════════
    # Sheet 3: Order Status — pie chart
    # ═══════════════════════════════════════════════════════════
    ws3 = wb.create_sheet('Order Status')
    add_title(ws3, 'Orders by Status', row=1, size=14)
    status_data = data['status']
    add_styled_table(ws3, status_data, start_row=3)

    chart3 = PieChart()
    chart3.title = "Orders by Status"
    chart3.style = 10
    chart3.width = 20
    chart3.height = 14
    data_ref = Reference(ws3, min_col=2, min_row=3, max_row=3 + len(status_data) - 1)
    cats_ref = Reference(ws3, min_col=1, min_row=4, max_row=3 + len(status_data) - 1)
    chart3.add_data(data_ref, titles_from_data=True)
    chart3.set_categories(cats_ref)
    chart3.dataLabels = DataLabelList()
    chart3.dataLabels.showPercent = True
    chart3.dataLabels.showCatName = True
    chart3.dataLabels.showVal = False
    # Color the pie slices
    pie_colors = ["0D9488", "F59E0B", "EF4444", "3B82F6", "8B5CF6"]
    for i, color in enumerate(pie_colors[:len(status_data) - 1]):
        from openpyxl.drawing.fill import PatternFillProperties, ColorChoice
        from openpyxl.chart.series import DataPoint
        pt = DataPoint(idx=i)
        pt.graphicalProperties = openpyxl.chart.series.SeriesLabel()
        # Use simpler coloring via series
    ws3.add_chart(chart3, "D2")

    ws3.column_dimensions['A'].width = 20
    ws3.column_dimensions['B'].width = 10

    # ═══════════════════════════════════════════════════════════
    # Sheet 4: Products — horizontal bar chart (top products)
    # ═══════════════════════════════════════════════════════════
    ws4 = wb.create_sheet('Products')
    add_title(ws4, 'Top Products by Revenue', row=1, size=14)
    prod_data = data['products']
    add_styled_table(ws4, prod_data, start_row=3)

    chart4 = BarChart()
    chart4.type = "bar"  # horizontal
    chart4.title = "Top Products by Revenue"
    chart4.y_axis.title = "Product"
    chart4.x_axis.title = "Revenue ($)"
    chart4.style = 10
    chart4.width = 24
    chart4.height = 14
    data_ref = Reference(ws4, min_col=2, min_row=3, max_row=3 + len(prod_data) - 1)
    cats_ref = Reference(ws4, min_col=1, min_row=4, max_row=3 + len(prod_data) - 1)
    chart4.add_data(data_ref, titles_from_data=True)
    chart4.set_categories(cats_ref)
    chart4.series[0].graphicalProperties.solidFill = "0D9488"
    ws4.add_chart(chart4, "D2")

    ws4.column_dimensions['A'].width = 30
    ws4.column_dimensions['B'].width = 16

    # ═══════════════════════════════════════════════════════════
    # Sheet 5: Orders — data only, no chart
    # ═══════════════════════════════════════════════════════════
    ws5 = wb.create_sheet('Orders')
    add_title(ws5, 'Sales Orders', row=1, size=14)
    orders_data = data['orders']
    add_styled_table(ws5, orders_data, start_row=3)

    for idx, w in enumerate([14, 22, 18, 8, 14, 12], 1):
        ws5.column_dimensions[get_column_letter(idx)].width = w

    # ═══════════════════════════════════════════════════════════
    # Sheet 6: Districts — bar chart of orders by district
    # ═══════════════════════════════════════════════════════════
    ws6 = wb.create_sheet('Districts')
    add_title(ws6, 'Orders by District', row=1, size=14)
    dist_data = data['districts']
    add_styled_table(ws6, dist_data, start_row=3)

    chart6 = BarChart()
    chart6.type = "col"
    chart6.title = "Orders by District"
    chart6.y_axis.title = "Orders"
    chart6.x_axis.title = "District"
    chart6.style = 10
    chart6.width = 24
    chart6.height = 14
    data_ref = Reference(ws6, min_col=2, min_row=3, max_row=3 + len(dist_data) - 1)
    cats_ref = Reference(ws6, min_col=1, min_row=4, max_row=3 + len(dist_data) - 1)
    chart6.add_data(data_ref, titles_from_data=True)
    chart6.set_categories(cats_ref)
    chart6.series[0].graphicalProperties.solidFill = "0D9488"
    ws6.add_chart(chart6, "D2")

    ws6.column_dimensions['A'].width = 20
    ws6.column_dimensions['B'].width = 10

    # ═══════════════════════════════════════════════════════════
    # Sheet 7: Analytics — line chart (App Visits vs New Users)
    # ═══════════════════════════════════════════════════════════
    ws7 = wb.create_sheet('Analytics')
    add_title(ws7, 'App Analytics', row=1, size=14)
    analytics_data = data['analytics']
    add_styled_table(ws7, analytics_data, start_row=3)

    chart7 = LineChart()
    chart7.title = "App Visits vs New Users"
    chart7.y_axis.title = "Count"
    chart7.x_axis.title = "Period"
    chart7.style = 10
    chart7.width = 22
    chart7.height = 14
    data_ref = Reference(ws7, min_col=2, min_row=3, max_col=3, max_row=3 + len(analytics_data) - 1)
    cats_ref = Reference(ws7, min_col=1, min_row=4, max_row=3 + len(analytics_data) - 1)
    chart7.add_data(data_ref, titles_from_data=True)
    chart7.set_categories(cats_ref)
    # Series 1: App Visits = blue
    chart7.series[0].graphicalProperties.solidFill = "3B82F6"
    chart7.series[0].graphicalProperties.line.solidFill = "3B82F6"
    # Series 2: New Users = teal
    if len(chart7.series) > 1:
        chart7.series[1].graphicalProperties.solidFill = "0D9488"
        chart7.series[1].graphicalProperties.line.solidFill = "0D9488"
    ws7.add_chart(chart7, "E2")

    for idx, w in enumerate([14, 14, 14], 1):
        ws7.column_dimensions[get_column_letter(idx)].width = w

    # ═══════════════════════════════════════════════════════════
    # Sheet 8: Alerts — data only, severity color-coded
    # ═══════════════════════════════════════════════════════════
    ws8 = wb.create_sheet('Alerts')
    add_title(ws8, 'Alerts & Issues', row=1, size=14)
    alert_data = data['alerts']
    add_styled_table(ws8, alert_data, start_row=3)

    # Color-code severity cells
    for i in range(len(alert_data) - 1):
        cell = ws8.cell(row=4 + i, column=1)
        if cell.value == 'Critical':
            cell.font = Font(bold=True, color='C0392B', size=11, name='Calibri')
        elif cell.value == 'Warning':
            cell.font = Font(bold=True, color='E67E22', size=11, name='Calibri')

    ws8.column_dimensions['A'].width = 12
    ws8.column_dimensions['B'].width = 20
    ws8.column_dimensions['C'].width = 40

    # ── Save to buffer and return ──
    buffer = io.BytesIO()
    wb.save(buffer)
    buffer.seek(0)

    return send_file(
        buffer,
        mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        as_attachment=True,
        download_name=f'Boss_Dashboard_{datetime.now().strftime("%Y-%m-%d")}.xlsx'
    )


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "ok", "timestamp": datetime.now().isoformat()})


if __name__ == '__main__':
    print("=" * 50)
    print("Boss Dashboard Excel Export Server")
    print("Running on http://localhost:5000")
    print("POST /api/export-excel — generate dashboard Excel")
    print("GET  /api/health          — health check")
    print("=" * 50)
    app.run(debug=True, port=5000)
