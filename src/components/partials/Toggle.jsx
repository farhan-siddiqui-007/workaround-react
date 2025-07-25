export const Toggle = ({ field, formik }) => {
  return (
    <label className="switch">
      <input
        type="checkbox"
        name={field}
        value={formik.values[field]}
        checked={formik.values[field] == 1}
        onChange={() => {
          formik.setFieldValue("status", formik.values[field] == "1" ? "0" : "1");
        }}
      />
      <span className="slider round"></span>
    </label>
  );
};
