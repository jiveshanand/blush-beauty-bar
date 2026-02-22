# Skincare Product Images

Place default/static skincare product images here.

These images are **bundled with the React app** at build time.

## Usage

```jsx
import moisturizerImg from './moisturizer.jpg';
<img src={moisturizerImg} alt="Moisturizer" />
```

## Suggested images
- `moisturizer.jpg`
- `serum.jpg`
- `face-wash.jpg`
- `toner.jpg`
- `sunscreen.jpg`

> Note: Admin-uploaded product images are stored in `backend/uploads/products/`
> and served via `http://localhost:5000/uploads/products/<filename>`
