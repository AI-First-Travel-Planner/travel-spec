# SPIKE-014 · Chạy đo Mapbox. Token nhập ẩn, chỉ sống trong tiến trình này, không ghi ra đĩa, không vào lịch sử lệnh.
# Chạy từ thư mục travel-spec\afp-backend\spikes:  .\SPIKE-014\measure-mapbox.ps1
$secure = Read-Host "Mapbox access token (public token pk.* là đủ)" -AsSecureString
$env:MAPBOX_TOKEN = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
try {
    python -X utf8 SPIKE-014/measure-mapbox.py SPIKE-014/pairs-ha-noi.csv SPIKE-014/results/summary.csv SPIKE-014/results/mapbox-aggregate.json
} finally {
    Remove-Item Env:MAPBOX_TOKEN -ErrorAction SilentlyContinue
}
